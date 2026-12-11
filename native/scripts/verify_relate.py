"""Native Relate integration smoke test; raises if the package is absent.

Run with `python scripts/verify_relate.py` from repository root on an internet-
enabled machine after `pip install -e '.[test]'`. This script is intentionally
not simulated: success requires a real embedded Relate .rl file.
"""
from importlib.metadata import version
from pathlib import Path
import sys
import tempfile

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from app.core import CYPHER, build_insights, new_observation, new_review
from app.storage import RelateStore

def main():
    import relate
    print('relate-db version:',version('relate-db'))
    with tempfile.TemporaryDirectory(prefix='missai-relate-smoke-') as td:
        file=Path(td)/'real-smoke.rl'
        store=RelateStore(file)
        assert len(store.list_cases())==12
        print('Cases in native Relate:',12)
        case=store.get_case('CASE-AT')
        insight=build_insights(case)
        assert len(case['observations'])==7
        assert insight['stats']['original_sources_used']==3
        print('Aurora loaded from Relate:',insight['stats'])
        query_counts = {intent: len(store.read_query(case['id'], intent)) for intent in CYPHER}
        assert all(query_counts.values())
        print('Native Cypher rows:',query_counts)
        roots = sorted((r['origin_id'],r['report_count']) for r in store.read_query(case['id'],'origins'))
        assert roots == [('AT-SRC-01',2),('AT-SRC-02',3),('AT-SRC-04',2)]
        print('Aurora origin groups:',roots)
        claim=case['claims'][0]
        store.upsert_review('CASE-AT',new_review(case['id'],claim['id'],'DISPUTED','Independent source check required before making identity claim.'))
        obs, proposed, run, edges = new_observation(case, {
            'description':'A fictional volunteer saw a notebook but could not identify its owner.',
            'observed_at':'2026-11-18T20:00:00Z', 'evidence_id':case['evidence'][0]['id'],
            'place_id':case['places'][0]['id'],
        })
        store.add_observation(case['id'],obs,proposed,run,edges)
        reopened=store.verify_persistence(case['id'])
        print('Closed/reopened read-only Relate:',reopened)
        assert reopened['persisted'] and reopened['real_relate']
        assert reopened['reviews']==1
        assert reopened['observations']==8
        assert any(row['run_id']==run['id'] and row['claim_id']==proposed['id']
                   for row in store.read_query(case['id'],'audit'))
        rows=store.read_query('CASE-AT','provenance')
        print('Parameterized provenance Cypher returned rows:',len(rows))
        assert rows
        store.close()
        assert file.exists(), 'No actual .rl file was created'
        print('Native file bytes:',file.stat().st_size)
        print('PASS: real Relate file, five graph queries, human review, intake and restart persistence')

if __name__=='__main__':main()
