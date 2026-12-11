import re
import pytest
from app.core import build_insights, make_nodes, seed_cases, follow_origin

ALL_CASES=seed_cases()

def test_twelve_cases():
    assert len(ALL_CASES)==12
    assert len({c['id'] for c in ALL_CASES})==12
    assert all(c['synthetic'] is True for c in ALL_CASES)

@pytest.mark.parametrize('case',ALL_CASES,ids=lambda c:c['slug'])
def test_case_has_interlocking_evidence(case):
    assert len(case['witness_statements'])>=3
    assert len(case['observations'])>=5
    assert len(case['sources'])>=5
    assert len(case['evidence'])>=5
    assert len(case['claims'])>=3
    assert len(case['expected_reveal'])>=85
    assert all(x.get('sha256') and len(x['sha256'])==64 for x in case['evidence'])
    ids={node['id'] for node in make_nodes(case)}
    assert all(e['source'] in ids and e['target'] in ids for e in case['edges'])
    assert any(e['type']=='REPOSTED_FROM' for e in case['edges'])

@pytest.mark.parametrize('case',ALL_CASES,ids=lambda c:c['slug'])
def test_shared_origin_detected(case):
    insight=build_insights(case)
    assert insight['shared_origins']
    assert len(insight['timeline'])==len(case['observations'])
    assert len(insight['provenance'])>=5
    assert any(g['count']>=2 for g in insight['shared_origins'])

@pytest.mark.parametrize('case',ALL_CASES,ids=lambda c:c['slug'])
def test_review_not_certification(case):
    for claim in case['claims']:
        assert claim['status']=='UNREVIEWED'
        assert claim['warning']
        assert not any(word in claim['status'] for word in ('PROVEN','IDENTIFIED','VERIFIED'))


def test_cyclic_source_lineage_is_detected():
    sources={'a':{'origin_id':'b'},'b':{'origin_id':'a'}}
    root,path,cycle=follow_origin('a',sources)
    assert cycle is True
    assert set(path)=={'a','b'}


def test_utc_timeline_sorted():
    for case in ALL_CASES:
        insight=build_insights(case)
        assert [e['time'] for e in insight['timeline']]==sorted(e['time'] for e in insight['timeline'])


def test_case_routes_distinct():
    assert len({c['slug'] for c in ALL_CASES})==len(ALL_CASES)


def test_no_real_case_ids_or_actual_tracking():
    for c in ALL_CASES:
        assert c['case_status']=='TRAINING / SYNTHETIC'
        assert all(x['precision']=='fictional approximate area' for x in c['places'])
