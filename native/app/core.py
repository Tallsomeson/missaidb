"""Domain model, graph insight engine, and case normalization.

The graph is the application source of truth. The JSON preview adapter is only a
clearly-labelled development fallback when `relate-db` is not installable.
"""
from __future__ import annotations
from collections import defaultdict
from copy import deepcopy
from datetime import datetime, timezone
import json
from pathlib import Path
from typing import Any
import uuid

ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = {'persons':'Person','places':'Place','sources':'Source','evidence':'Evidence','observations':'Observation','claims':'Claim','agent_runs':'AgentRun','reviews':'Review'}
ALLOWED_EDGES = {'HAS_OBSERVATION','HAS_CLAIM','SUPPORTED_BY','RETRIEVED_FROM','REPOSTED_FROM','AT','REPORTED_BY','ABOUT','READ','PROPOSED','DECIDES','CONTRADICTS'}
VALID_REVIEW = {'ACCEPTED_FOR_REVIEW','DISPUTED','REJECTED','NEEDS_MORE_EVIDENCE'}

def utcnow(): return datetime.now(timezone.utc).isoformat()

def seed_cases() -> list[dict]:
    return [json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT/'scenarios').glob('*.json'),key=lambda p:(0 if p.stem=='aurora-terminal' else 1,p.stem))]

def make_nodes(case:dict) -> list[dict]:
    items = [{'id':case['id'],'case_id':case['id'],'kind':'Case','label':case['title'],'data':{k:v for k,v in case.items() if k not in (*CATEGORIES.keys(),'edges')}}]
    for field,kind in CATEGORIES.items():
        for element in case.get(field,[]):
            items.append({'id':element['id'],'case_id':case['id'],'kind':kind,'label':element.get('label', element['id']),'data':deepcopy(element)})
    return items

def normalize_case(nodes:list[dict], edges:list[dict]) -> dict:
    cases=[n for n in nodes if n['kind']=='Case']
    if not cases:raise KeyError('Case not found')
    obj=deepcopy(cases[0]['data']);obj['id']=cases[0]['id']
    for field,kind in CATEGORIES.items():
        obj[field]=[deepcopy(n['data']) for n in nodes if n['kind']==kind]
    obj['edges']=deepcopy(edges)
    return obj

def graph_nodes(case:dict) -> list[dict]:
    return make_nodes(case)

def follow_origin(source_id:str, sources:dict[str,dict]) -> tuple[str,list[str],bool]:
    path=[];cur=source_id;seen=set()
    while cur and cur in sources and len(path) <= 32:
        if cur in seen:return cur,path,True
        seen.add(cur);path.append(cur)
        nxt=sources[cur].get('origin_id')
        if not nxt:return cur,path,False
        cur=nxt
    return source_id,path,False

def build_insights(case:dict) -> dict:
    sources={s['id']:s for s in case.get('sources',[])}
    evs={e['id']:e for e in case.get('evidence',[])}
    parents=defaultdict(set)
    contradictions=defaultdict(set)
    for edge in case.get('edges',[]):
        if edge['type']=='REPOSTED_FROM':
            parents[edge['source']].add(edge['target'])
        elif edge['type']=='CONTRADICTS':
            contradictions[edge['source']].add(edge['target'])
            contradictions[edge['target']].add(edge['source'])
    grouped=defaultdict(list)
    originals={}
    provenance=[]
    for o in case.get('observations',[]):
        for evid in o.get('evidence_ids',[]):
            if evid not in evs:continue
            src=evs[evid].get('source_id')
            origin,chain,cycle=follow_origin(src,sources)
            resolved = (
                not cycle and bool(chain) and not sources[chain[-1]].get('origin_id')
                and all(parents[a] == {b} for a,b in zip(chain,chain[1:]))
                and not parents[chain[-1]]
            )
            if resolved:
                grouped[origin].append(o['id'])
                originals.setdefault(o['id'], origin)
            provenance.append({'observation_id':o['id'],'observation':o['label'],'evidence_id':evid,'evidence':evs[evid]['label'],'source_id':src,'origin_id':origin if resolved else None,'origin':sources[origin]['label'] if resolved else 'Unresolved source lineage', 'chain':chain, 'cycle_detected':cycle,'sha256':evs[evid].get('sha256')})
    duplicate=[]
    for root,ids in grouped.items():
        uniq=list(dict.fromkeys(ids))
        if len(uniq)>1:
            duplicate.append({'origin_id':root,'origin':sources.get(root,{}).get('label','Unknown'), 'observations':uniq,'count':len(uniq),'distinct_origins':1,'explanation':'These observations depend on the same source lineage; they are not independent corroboration.'})
    duplicate.sort(key=lambda d:-d['count'])
    claims=case.get('claims',[])
    disputes=[{'claim_id':c['id'],'claim':c.get('text',c.get('label','')),'status':c.get('status'),'caution':c.get('warning',''),'observation_ids':c.get('observation_ids',[]),'contradicts':sorted(contradictions[c['id']])} for c in claims if c.get('status')!='REJECTED' or contradictions[c['id']]]
    timeline=sorted([{'id':o['id'],'time':o['observed_at'],'reported_at':o.get('reported_at'),'label':o['label'],'witness':o.get('witness',''),'status':o.get('review_status','UNREVIEWED'),'source_root_id':originals.get(o['id']),'place_id':o.get('place_id')} for o in case.get('observations',[])],key=lambda o:(o['time'],o['id']))
    reviews=sorted(case.get('reviews',[]),key=lambda x:x.get('reviewed_at',''))
    count_origins=len(grouped)
    return {'case_id':case['id'],'timeline':timeline,'shared_origins':duplicate,'provenance':provenance,'review_queue':disputes,'reviews':reviews,'stats':{'observations':len(case.get('observations',[])),'evidence':len(case.get('evidence',[])),'sources':len(sources),'original_sources_used':count_origins,'claims':len(claims),'unreviewed':len([c for c in claims if c.get('status')=='UNREVIEWED']),'reviews':len(reviews)}}

def fixed_answer(case:dict, intent:str) -> dict:
    data=build_insights(case)
    if intent=='timeline':
        text=f"{len(data['timeline'])} observations, ordered by reported observation time. Clock bases may differ: this is not a verified movement reconstruction."
        return {'title':'Evidence-linked timeline','summary':text,'rows':data['timeline'],'caveats':['A witness timestamp does not prove identity or exact clock synchronization.']}
    if intent=='origins':
        groups=data['shared_origins'];n=sum(x['count'] for x in groups)
        text=f"{len(groups)} shared-origin clusters involving {n} observations. Multiple reports may come from one originating artifact."
        return {'title':'Source independence audit','summary':text,'rows':groups,'caveats':['Source independence cannot establish whether a witness is truthful.']}
    if intent=='contradictions':
        return {'title':'Human review queue','summary':f"{len(data['review_queue'])} claims need scrutiny. Disputes must remain visible alongside the underlying evidence.",'rows':data['review_queue'],'caveats':['These are proposed interpretations; no inference is certified.']}
    if intent=='provenance':
        return {'title':'Evidence provenance','summary':'Every observation points to an artifact and an originating source chain.','rows':data['provenance'],'caveats':['Fixture hashes are integrity identifiers for synthetic text, not external corroboration.']}
    if intent=='audit':
        return {'title':'Agent and reviewer trail','summary':f"{len(case.get('agent_runs',[]))} fixture extraction runs, {len(data['reviews'])} human review actions.",'rows':case.get('agent_runs',[])+data['reviews'],'caveats':['The fixture extractor is deterministic and is not a live large-language-model call.']}
    raise KeyError('Unknown safe query')

CYPHER={
 'timeline':'''MATCH (c:Case {id:$case_id})-[:HAS_OBSERVATION]->(o:Observation)
OPTIONAL MATCH (o)-[:REPORTED_BY]->(w:Person)
RETURN o.id AS id, o.observed_at AS observed_at, o.reported_at AS reported_at,
       w.id AS witness_id, o.data AS data ORDER BY observed_at, id LIMIT 100''',
 'provenance':'''MATCH (c:Case {id:$case_id})-[:HAS_OBSERVATION]->(o:Observation)-[:SUPPORTED_BY]->(e:Evidence)-[:RETRIEVED_FROM]->(s:Source)
RETURN o.id AS observation_id, e.id AS evidence_id, e.sha256 AS sha256,
       s.id AS source_id ORDER BY observation_id, evidence_id LIMIT 200''',
 'origins':'''MATCH (c:Case {id:$case_id})-[:HAS_OBSERVATION]->(o:Observation)-[:SUPPORTED_BY]->(e:Evidence)-[:RETRIEVED_FROM]->(s:Source)
MATCH (s)-[:REPOSTED_FROM*0..32]->(root:Source)
WHERE root.case_id = $case_id AND root.origin_id IS NULL
  AND NOT (root)-[:REPOSTED_FROM]->(:Source)
RETURN root.id AS origin_id, collect(DISTINCT o.id) AS observations,
       count(DISTINCT o.id) AS report_count ORDER BY report_count DESC, origin_id LIMIT 200''',
 'contradictions':'''MATCH (c:Case {id:$case_id})-[:HAS_CLAIM]->(k:Claim)
OPTIONAL MATCH (k)-[:CONTRADICTS]->(other:Claim)
RETURN k.id AS claim_id, k.status AS status, collect(DISTINCT other.id) AS contradicts,
       k.data AS claim_data ORDER BY claim_id LIMIT 100''',
 'audit':'''MATCH (run:AgentRun {case_id:$case_id})-[:PROPOSED]->(c:Claim)
OPTIONAL MATCH (run)-[:READ]->(e:Evidence)
OPTIONAL MATCH (r:Review)-[:DECIDES]->(c)
RETURN run.id AS run_id, c.id AS claim_id, collect(DISTINCT e.id) AS read_evidence,
       collect(DISTINCT r.id) AS reviews ORDER BY run_id, claim_id LIMIT 100'''
}

def new_review(case_id:str,claim_id:str,decision:str,reason:str,reviewer:str='Human reviewer') -> dict:
    if decision not in VALID_REVIEW:raise ValueError('Invalid review decision')
    if not 12<=len(reason.strip())<=2000:raise ValueError('Review reason must be 12–2,000 characters')
    return {'id':'REV-'+uuid.uuid4().hex[:12].upper(),'case_id':case_id,'label':f'{decision} · {claim_id}', 'claim_id':claim_id,'decision':decision,'reason':reason.strip(),'reviewer':reviewer.strip()[:80] or 'Human reviewer','reviewed_at':utcnow(),'synthetic':True}


def new_observation(case:dict,body:dict) -> tuple[dict,dict,dict,list[dict]]:
    text=body.get('description','').strip()
    if not 20<=len(text)<=2500:raise ValueError('Observation must be between 20 and 2,500 characters')
    eid=body.get('evidence_id')
    evidence=next((x for x in case['evidence'] if x['id']==eid),None)
    if not evidence:raise ValueError('Choose an existing evidence artifact')
    place=body.get('place_id')
    if not any(x['id']==place for x in case['places']):raise ValueError('Choose a listed place')
    time=body.get('observed_at')
    try:datetime.fromisoformat(time.replace('Z','+00:00'))
    except (ValueError,TypeError,AttributeError):raise ValueError('Invalid ISO observation time') from None
    token=uuid.uuid4().hex[:9].upper()
    obs={'id':f'OBS-NEW-{token}','label':text[:70],'description':text,'observed_at':time,'reported_at':utcnow(),'time_basis':'user-submitted synthetic training statement; unverified','witness':'Submitted statement','review_status':'UNREVIEWED','evidence_ids':[eid],'place_id':place}
    claim={'id':f'CLM-NEW-{token}','label':'Investigate new statement: '+text[:95],'text':'Investigate new statement: '+text[:95],'warning':'New intake statements are proposed, not facts.','status':'UNREVIEWED','observation_ids':[obs['id']]}
    run={'id':f'RUN-NEW-{token}','label':'Deterministic intake (no LLM)','agent':'deterministic-intake-v1','status':'PROPOSED','model':'none','warning':'No LLM called. Structured user input was captured as unreviewed.'}
    edges=[{'source':case['id'],'target':obs['id'],'type':'HAS_OBSERVATION'}, {'source':obs['id'],'target':eid,'type':'SUPPORTED_BY'}, {'source':obs['id'],'target':place,'type':'AT'}, {'source':case['id'],'target':claim['id'],'type':'HAS_CLAIM'}, {'source':claim['id'],'target':obs['id'],'type':'ABOUT'}, {'source':run['id'],'target':eid,'type':'READ'}, {'source':run['id'],'target':claim['id'],'type':'PROPOSED'}]
    return obs,claim,run,edges
