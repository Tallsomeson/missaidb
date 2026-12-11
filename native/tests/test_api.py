import json
import pytest


def test_home_and_health(client):
    r=client.get('/')
    assert r.status_code==200
    assert 'brand-name' in r.text
    h=client.get('/api/health').json()
    assert h['synthetic_only'] is True
    assert h['real_relate'] is False
    assert 'PREVIEW' in h['storage']


def test_list_and_detail_all_cases(client):
    res=client.get('/api/cases')
    assert res.status_code==200
    assert res.json()['count']==12
    for item in res.json()['cases']:
        detail=client.get('/api/cases/'+item['id'])
        assert detail.status_code==200
        assert detail.json()['id']==item['id']
        assert client.get('/api/cases/'+item['id']+'/graph').json()['edges']
        assert client.get('/api/cases/'+item['id']+'/insights').json()['shared_origins']


def test_query_registry_whitelist(client):
    meta=client.get('/api/meta/queries').json()
    assert meta['arbitrary_cypher_allowed'] is False
    assert set(meta['queries'])=={'timeline','provenance','origins','contradictions','audit'}
    for name in meta['queries']:
        res=client.get('/api/cases/CASE-AT/query/'+name)
        assert res.status_code==200
        assert 'cypher' in res.json()
    assert client.get('/api/cases/CASE-AT/query/DELETE%20ALL').status_code==404


def test_review_updates_and_reloads(client):
    c=client.get('/api/cases/CASE-AT').json()
    claim_id=c['claims'][0]['id']
    body={'decision':'DISPUTED','reason':'A source appears to be a derivative, not an independent direct account.','reviewer':'QA reviewer'}
    r=client.post(f'/api/cases/CASE-AT/claims/{claim_id}/reviews',json=body)
    assert r.status_code==201
    assert r.json()['persisted'] is True
    refreshed=client.get('/api/cases/CASE-AT').json()
    assert refreshed['claims'][0]['status']=='DISPUTED'
    assert any(e['type']=='DECIDES' and e['target']==claim_id for e in refreshed['edges'])
    assert len(refreshed['reviews'])==1
    assert client.get('/api/cases/CASE-AT/query/audit').json()['rows']
    persisted=client.post('/api/cases/CASE-AT/verify-persistence').json()
    assert persisted['persisted'] is True
    assert persisted['real_relate'] is False


def test_review_invalid_decision(client):
    cid=client.get('/api/cases/CASE-AT').json()['claims'][0]['id']
    r=client.post(f'/api/cases/CASE-AT/claims/{cid}/reviews',json={'decision':'PROVEN','reason':'Never assert such a thing automatically'})
    assert r.status_code==422


def test_review_reason_required(client):
    cid=client.get('/api/cases/CASE-AT').json()['claims'][0]['id']
    r=client.post(f'/api/cases/CASE-AT/claims/{cid}/reviews',json={'decision':'DISPUTED','reason':'Too brief'})
    assert r.status_code==422


def test_add_observation_write_then_read_and_export(client):
    c=client.get('/api/cases/CASE-AT').json()
    count=len(c['observations'])
    b={'description':'Fictional witness saw a bus arrive, but did not identify any of its passengers.','evidence_id':c['evidence'][0]['id'],'place_id':c['places'][0]['id'],'observed_at':'2026-11-12T18:22:00Z'}
    r=client.post('/api/cases/CASE-AT/observations',json=b)
    assert r.status_code==201
    res=r.json();assert res['claim']['status']=='UNREVIEWED'
    revised=client.get('/api/cases/CASE-AT').json()
    assert len(revised['observations'])==count+1
    assert any(e['type']=='READ' and e['source']==res['agent_run']['id'] for e in revised['edges'])
    assert client.get('/api/cases/CASE-AT/export').status_code==200
    assert len(client.get('/api/cases/CASE-AT/export').json()['observations'])==count+1
    p=client.post('/api/cases/CASE-AT/verify-persistence').json()
    assert p['persisted']


def test_observation_must_reference_real_evidence(client):
    r=client.post('/api/cases/CASE-AT/observations',json={'description':'A made-up observation with missing source reference','evidence_id':'DOES-NOT-EXIST','place_id':'NO','observed_at':'2026-11-12T18:22:00Z'})
    assert r.status_code==422


def test_no_unreviewed_person_track_endpoint(client):
    assert client.get('/api/track/person123').status_code==404
    assert client.get('/api/live-search').status_code==404
    assert client.post('/api/cypher',json={'query':'MATCH (n) DELETE n'}).status_code==404


def test_case_not_found(client):
    assert client.get('/api/cases/REAL-PERSON').status_code==404
    assert client.get('/api/cases/REAL-PERSON/graph').status_code==404
