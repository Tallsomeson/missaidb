"""MissAI TraceGraph local-first synthetic case investigation web application.

Safety: no real case input, no live scraping, no person-identification tooling.
The demo binds to localhost by default and uses only synthetic evidence.
"""
from __future__ import annotations
from contextlib import asynccontextmanager
from pathlib import Path
import os
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from app.storage import RelateStore, open_store
from app.core import CYPHER, build_insights, fixed_answer, graph_nodes, new_review, new_observation, ROOT

store=None
@asynccontextmanager
async def lifespan(_app:FastAPI):
    global store
    store=open_store()
    try:
        yield
    finally:
        store.close()

app=FastAPI(title='MissAI TraceGraph',description='Synthetic local-first evidence provenance explorer',version='1.0.0',lifespan=lifespan)
app.mount('/assets',StaticFiles(directory=str(ROOT/'web')),name='assets')

def get_case(cid):
    try:return store.get_case(cid)
    except KeyError:raise HTTPException(status_code=404,detail='Synthetic case not found') from None

@app.get('/')
def home():return FileResponse(ROOT/'web'/'index.html')

@app.get('/api/health')
async def health():
    return {'name':'MissAI TraceGraph','status':'ok','storage':store.backend,'real_relate':store.backend.startswith('RELATE'),'synthetic_only':True,'application':'local-first prototype','version':'1.0.0'}

@app.get('/api/cases')
async def cases():
    result=[]
    for c in store.list_cases():
        stats=build_insights(c)['stats']
        result.append({k:c[k] for k in ['id','slug','title','category','accent','risk','synopsis','case_status'] if k in c}|{'stats':stats})
    result.sort(key=lambda item: item['id'] != 'CASE-AT')
    return {'cases':result,'count':len(result),'storage':store.backend}

@app.get('/api/cases/{cid}')
async def case(cid:str):return get_case(cid)

@app.get('/api/cases/{cid}/graph')
async def graph(cid:str):
    c=get_case(cid)
    return {'nodes':graph_nodes(c),'edges':c.get('edges',[]),'synthetic':True,'storage':store.backend}

@app.get('/api/cases/{cid}/insights')
async def insights(cid:str):return build_insights(get_case(cid))

@app.get('/api/cases/{cid}/query/{intent}')
async def query(cid:str,intent:str):
    if intent not in CYPHER:raise HTTPException(status_code=404,detail='Query not found; use one of the five safe operations')
    c=get_case(cid)
    # For the Relate backend the graph was read live from Relate, and this is
    # the corresponding inspectable Cypher pattern. No arbitrary write Cypher.
    real=store.backend.startswith('RELATE')
    raw=store.read_query(cid,intent) if real else []
    return {**fixed_answer(c,intent),'intent':intent,'cypher':CYPHER[intent],'storage':store.backend,'execution':'executed allowlisted Cypher against Relate plus interpreted graph result' if real else 'preview graph analysis only — Relate not installed','actual_cypher_rows':raw,'relate_query_executed':real}

class ReviewIn(BaseModel):
    decision:str
    reason:str=Field(min_length=12,max_length=2000)
    reviewer:str=Field(default='Human reviewer',max_length=80)

@app.post('/api/cases/{cid}/claims/{claim_id}/reviews',status_code=201)
async def review(cid:str,claim_id:str,body:ReviewIn):
    c=get_case(cid)
    if claim_id not in {q['id'] for q in c['claims']}:raise HTTPException(status_code=404,detail='Claim not found')
    try:
        result=new_review(cid,claim_id,body.decision,body.reason,body.reviewer)
        store.upsert_review(cid,result)
        return {'review':result,'persisted':True,'storage':store.backend}
    except ValueError as e:raise HTTPException(status_code=422,detail=str(e)) from None

class ObservationIn(BaseModel):
    description:str=Field(min_length=20,max_length=2500)
    evidence_id:str
    place_id:str
    observed_at:str

@app.post('/api/cases/{cid}/observations',status_code=201)
async def observation(cid:str,body:ObservationIn):
    c=get_case(cid)
    try:
        obs,claim,run,edges=new_observation(c,body.model_dump())
        store.add_observation(cid,obs,claim,run,edges)
        return {'observation':obs,'claim':claim,'agent_run':run,'persisted':True,'storage':store.backend}
    except ValueError as e:raise HTTPException(status_code=422,detail=str(e)) from None

@app.get('/api/cases/{cid}/export')
async def export(cid:str):
    case=get_case(cid)
    return JSONResponse(case,headers={'Content-Disposition':f'attachment; filename="{case["slug"]}-synthetic-export.json"','Cache-Control':'no-store'})

@app.post('/api/cases/{cid}/verify-persistence')
async def verify(cid:str):
    get_case(cid)
    return store.verify_persistence(cid)

@app.get('/api/handoff/relate')
async def export_relate():
    if not isinstance(store, RelateStore):
        raise HTTPException(status_code=409,detail='Open the application in native Relate mode to export the graph.')
    return Response(store.export_file(),media_type='application/octet-stream',headers={
        'Content-Disposition':'attachment; filename="missai-demo.rl"',
        'Cache-Control':'no-store',
    })

@app.get('/api/meta/queries')
async def meta_queries():return {'queries':CYPHER,'storage':store.backend,'arbitrary_cypher_allowed':False}
