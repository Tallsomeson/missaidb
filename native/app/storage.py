"""Relate single-file graph store with an explicit JSON-only preview fallback.

The fallback is never passed off as a Relate installation: the API and UI identify
its status. Running with `MISSAI_STORAGE=relate` fails loudly if the native package
is missing, so judges cannot inadvertently receive a fake Relate demo.
"""
from __future__ import annotations
from contextlib import contextmanager
from copy import deepcopy
import json
import os
from pathlib import Path
import threading
from typing import Any
from app.core import CATEGORIES, ALLOWED_EDGES, make_nodes, normalize_case, seed_cases

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'data'
LABELS={'Case',*CATEGORIES.values()}

class PreviewStore:
    backend='JSON PREVIEW — NOT RELATE'
    def __init__(self,path:Path):
        self.path=path;self.lock=threading.RLock();self.path.parent.mkdir(parents=True,exist_ok=True)
        if not self.path.exists():self._write(seed_cases())
    def _write(self,cases):
        tmp=self.path.with_suffix(self.path.suffix+'.tmp')
        tmp.write_text(json.dumps(cases,indent=2,ensure_ascii=False)+'\n', encoding='utf-8')
        os.replace(tmp,self.path)
    def _read(self):return json.loads(self.path.read_text(encoding='utf-8'))
    def list_cases(self):
        with self.lock:
            return [deepcopy(x) for x in self._read()]
    def get_case(self,case_id):
        with self.lock:
            for c in self._read():
                if c['id']==case_id:return deepcopy(c)
        raise KeyError(case_id)
    def upsert_review(self,case_id,review):
        with self.lock:
            cases=self._read();found=False
            for c in cases:
                if c['id']==case_id:
                    claim=next((q for q in c['claims'] if q['id']==review['claim_id']),None)
                    if claim is None:raise KeyError(review['claim_id'])
                    claim['status']=review['decision'];c.setdefault('reviews',[]).append(review)
                    c['edges'].append({'source':review['id'],'target':claim['id'],'type':'DECIDES'})
                    found=True;break
            if not found:raise KeyError(case_id)
            self._write(cases)
        return review
    def add_observation(self,case_id,obs,claim,run,edges):
        with self.lock:
            cases=self._read();found=False
            for c in cases:
                if c['id']==case_id:
                    c['observations'].append(obs);c['claims'].append(claim);c['agent_runs'].append(run);c['edges'].extend(edges)
                    found=True;break
            if not found:raise KeyError(case_id)
            self._write(cases)
        return obs
    def verify_persistence(self,case_id):
        before=self.get_case(case_id); reloaded=PreviewStore(self.path).get_case(case_id)
        return {'persisted':before==reloaded,'backend':self.backend,'path':str(self.path.relative_to(ROOT)) if self.path.is_relative_to(ROOT) else str(self.path),'real_relate':False,'observations':len(reloaded['observations']),'reviews':len(reloaded['reviews'])}
    def close(self):pass

class RelateStore:
    backend='RELATE SINGLE-FILE .RL'
    def __init__(self,path:Path):
        import relate
        self.relate=relate;self.path=path;self.lock=threading.RLock()
        self.path.parent.mkdir(parents=True,exist_ok=True)
        self.conn=relate.connect(str(path))
        try:
            count=self._fetch('MATCH (c:Case) RETURN count(c) AS n')
            if not count or int(count[0]['n'])==0:
                with self._transaction():
                    for case in seed_cases():
                        self._seed(case)
        except BaseException:
            self.conn.close()
            raise

    @contextmanager
    def _transaction(self):
        self.conn.autocommit = False
        try:
            yield
            self.conn.commit()
        except BaseException:
            self.conn.rollback()
            raise
        finally:
            self.conn.autocommit = True
    def _fetch(self,query,params=None):
        cur=self.conn.execute(query,params or {})
        return [dict(r) for r in cur.fetchall()]
    def _add_node(self,kind,case_id,data):
        if kind not in LABELS:raise ValueError('Unrecognized node kind')
        nid=data['id'];payload=json.dumps(data,ensure_ascii=False,separators=(',',':'))
        props = {key: data[key] for key in ('observed_at','reported_at','sha256','origin_id','status') if data.get(key) is not None}
        self.conn.execute(
            f'CREATE (n:Record:{kind} {{id:$id,case_id:$case_id,kind:$kind,data:$data}}) SET n += $props',
            {'id':nid,'case_id':case_id,'kind':kind,'data':payload,'props':props},
        )
    def _add_edge(self,case_id,edge):
        kind=edge['type']
        if kind not in ALLOWED_EDGES:raise ValueError('Unknown graph relation')
        rows = self._fetch(
            f'MATCH (a:Record {{case_id:$case_id,id:$source}}), (b:Record {{case_id:$case_id,id:$target}}) '
            f'CREATE (a)-[:{kind}]->(b) RETURN count(*) AS linked',
            {'case_id':case_id,'source':edge['source'],'target':edge['target']},
        )
        if rows[0]['linked'] != 1:
            raise ValueError(f"Expected one {kind} link between case records")
    def _seed(self,case):
        for node in make_nodes(case):
            payload=node['data'] if node['kind']!='Case' else {'id':case['id'],**node['data']}
            self._add_node(node['kind'],case['id'],payload)
        for edge in case['edges']:self._add_edge(case['id'],edge)
    def read_query(self, case_id, intent):
        from app.core import CYPHER
        if intent not in CYPHER:raise ValueError('Unrecognized safe query')
        with self.lock:return self._fetch(CYPHER[intent], {'case_id':case_id})
    def list_cases(self):
        with self.lock:
            ids=self._fetch('MATCH (c:Case) RETURN c.id AS id ORDER BY c.id')
            return [self.get_case(row['id']) for row in ids]
    def get_case(self,case_id):
        with self.lock:
            nodes=self._fetch('MATCH (n:Record {case_id:$case_id}) RETURN n.id AS id,n.kind AS kind,n.data AS data ORDER BY id',{'case_id':case_id})
            if not nodes:raise KeyError(case_id)
            records=[{'id':n['id'],'kind':n['kind'],'data':json.loads(n['data'])} for n in nodes]
            edges=self._fetch('MATCH (a:Record {case_id:$case_id})-[r]->(b:Record {case_id:$case_id}) RETURN a.id AS source,b.id AS target,type(r) AS type ORDER BY source,target,type',{'case_id':case_id})
            return normalize_case(records,edges)
    def upsert_review(self,case_id,review):
        with self.lock:
            case=self.get_case(case_id)
            claim=next((q for q in case['claims'] if q['id']==review['claim_id']),None)
            if claim is None:raise KeyError(review['claim_id'])
            with self._transaction():
                self._add_node('Review',case_id,review)
                self._add_edge(case_id,{'source':review['id'],'target':claim['id'],'type':'DECIDES'})
                claim['status']=review['decision']
                self.conn.execute(
                    'MATCH (c:Claim {id:$id,case_id:$case_id}) SET c.data=$data,c.status=$status',
                    {'id':claim['id'],'case_id':case_id,'status':review['decision'],'data':json.dumps(claim,ensure_ascii=False,separators=(',',':'))},
                )
        return review
    def add_observation(self,case_id,obs,claim,run,edges):
        with self.lock:
            if not self.get_case(case_id):raise KeyError(case_id)
            with self._transaction():
                for kind,obj in [('Observation',obs),('Claim',claim),('AgentRun',run)]:
                    self._add_node(kind,case_id,obj)
                for edge in edges:self._add_edge(case_id,edge)
        return obs
    def verify_persistence(self,case_id):
        with self.lock:
            before=self.get_case(case_id)
            self.conn.commit();self.conn.close()
            # Crucial handoff proof: close writer, reopen single-file store, query
            # without reconstructing it from fixture JSON.
            try:
                with self.relate.connect(str(self.path),read_only=True) as reader:
                    rows=[dict(x) for x in reader.execute('MATCH (c:Case {id:$id}) RETURN c.id AS id',{'id':case_id}).fetchall()]
            finally:self.conn=self.relate.connect(str(self.path))
            after=self.get_case(case_id)
            return {'persisted':before==after and bool(rows),'backend':self.backend,'path':str(self.path.relative_to(ROOT)) if self.path.is_relative_to(ROOT) else str(self.path),'real_relate':True,'observations':len(after['observations']),'reviews':len(after['reviews'])}
    def close(self):self.conn.commit();self.conn.close()

    def export_file(self):
        with self.lock:
            self.conn.close()
            try:
                return self.path.read_bytes()
            finally:
                self.conn = self.relate.connect(str(self.path))


def open_store():
    mode=os.getenv('MISSAI_STORAGE','auto').lower()
    if mode not in ('auto','relate','preview'):raise ValueError('MISSAI_STORAGE must be auto, relate or preview')
    if mode=='preview':return PreviewStore(Path(os.getenv('MISSAI_PREVIEW_PATH',str(DATA/'preview-cases.json'))))
    try:
        import relate  # noqa: F401
    except ImportError as exc:
        if mode=='relate':raise RuntimeError('Relate is REQUIRED for hackathon submission. Install with pip install relate-db') from exc
        return PreviewStore(Path(os.getenv('MISSAI_PREVIEW_PATH',str(DATA/'preview-cases.json'))))
    return RelateStore(Path(os.getenv('MISSAI_RELATE_PATH',str(DATA/'missai-demo.rl'))))
