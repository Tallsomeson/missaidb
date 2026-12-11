import json

from fastapi.testclient import TestClient
import pytest

from app.core import CYPHER, make_nodes, seed_cases
from app.main import app
from app.storage import RelateStore


CASES = seed_cases()


@pytest.fixture(scope="module")
def native(tmp_path_factory):
    path = tmp_path_factory.mktemp("native") / "scenarios.rl"
    with pytest.MonkeyPatch.context() as env:
        env.setenv("MISSAI_STORAGE", "relate")
        env.setenv("MISSAI_RELATE_PATH", str(path))
        with TestClient(app) as client:
            assert client.get("/api/health").json()["real_relate"] is True
            assert client.get("/api/cases").json()["count"] == 12
            yield client


@pytest.mark.parametrize("fixture", CASES, ids=lambda case: case["slug"])
def test_native_scenario(native, fixture):
    """Nine matrix checks per case, with real queries and mutation state."""
    base = f'/api/cases/{fixture["id"]}'
    case = native.get(base).json()

    # CASE_LOAD
    graph = native.get(f"{base}/graph").json()
    assert {record["id"] for record in graph["nodes"]} == {record["id"] for record in make_nodes(fixture)}
    assert sorted(graph["edges"], key=str) == sorted(fixture["edges"], key=str)
    queries = {intent: native.get(f"{base}/query/{intent}").json() for intent in CYPHER}
    assert all(query["relate_query_executed"] and query["actual_cypher_rows"] for query in queries.values())

    # TIMELINE
    timeline = queries["timeline"]["actual_cypher_rows"]
    assert [row["observed_at"] for row in timeline] == sorted(obs["observed_at"] for obs in fixture["observations"])
    assert all(row["reported_at"] for row in timeline)

    # SHARED_ORIGIN
    origins = queries["origins"]["actual_cypher_rows"]
    assert any(row["report_count"] > 1 for row in origins)
    assert len(origins) == native.get(f"{base}/insights").json()["stats"]["original_sources_used"]
    if fixture["id"] == "CASE-AT":
        assert sorted(row["report_count"] for row in origins) == [2, 2, 3]

    # PROVENANCE
    provenance = queries["provenance"]["actual_cypher_rows"]
    assert {row["observation_id"] for row in provenance} == {obs["id"] for obs in fixture["observations"]}
    assert all(len(row["sha256"]) == 64 and row["source_id"] for row in provenance)

    # CLAIM
    assert all(row["status"] == "UNREVIEWED" and json.loads(row["claim_data"])["warning"]
               for row in queries["contradictions"]["actual_cypher_rows"])

    # REVIEW
    claim = case["claims"][0]["id"]
    review_endpoint = f"{base}/claims/{claim}/reviews"
    decisions = []
    for decision in ("NEEDS_MORE_EVIDENCE", "DISPUTED"):
        response = native.post(review_endpoint, json={
            "decision": decision, "reason": f"Synthetic reviewer requests source checks for {decision}.",
        })
        assert response.status_code == 201
        decisions.append(response.json()["review"])

    # INTAKE
    response = native.post(f"{base}/observations", json={
        "description": "Fictional training statement. The identity is uncertain.",
        "evidence_id": case["evidence"][0]["id"],
        "place_id": case["places"][0]["id"],
        "observed_at": "2026-11-12T18:22:00Z",
    })
    assert response.status_code == 201
    intake = response.json()
    assert intake["claim"]["status"] == "UNREVIEWED"

    # PERSISTENCE
    assert native.post(f"{base}/verify-persistence").json()["persisted"] is True
    saved = native.get(f"{base}/export").json()
    assert next(row for row in saved["claims"] if row["id"] == claim)["status"] == "DISPUTED"
    assert {review["id"]: review for review in saved["reviews"]} == {review["id"]: review for review in decisions}
    assert intake["observation"] in saved["observations"]
    audit = native.get(f"{base}/query/audit").json()["actual_cypher_rows"]
    assert any(row["run_id"] == intake["agent_run"]["id"]
               and row["claim_id"] == intake["claim"]["id"]
               and row["read_evidence"] == [case["evidence"][0]["id"]] for row in audit)

    # PRIVACY: fixture markers and approximate places only.
    assert saved["synthetic"] is True
    assert all(place["precision"] == "fictional approximate area" for place in saved["places"])
    assert all(review["synthetic"] for review in saved["reviews"])


def test_native_download_and_negative_cases(native, tmp_path):
    export = native.get("/api/handoff/relate")
    assert export.status_code == 200
    path = tmp_path / "download.rl"
    path.write_bytes(export.content)
    import relate
    with relate.connect(str(path), read_only=True) as reader:
        assert reader.execute("MATCH (c:Case) RETURN count(c) AS n").single()["n"] == 12
    assert native.get("/api/cases/unknown/query/origins").status_code == 404
    assert native.get("/api/cases/CASE-AT/query/unknown").status_code == 404
    assert native.post("/api/cases/CASE-AT/observations", json={
        "description": "Synthetic statement with an unknown evidence identifier.",
        "evidence_id": "CASE-AE", "place_id": "unknown", "observed_at": "2026-12-11T00:00:00Z",
    }).status_code == 422


def test_bad_edge_rolls_back_native_intake(tmp_path):
    from app.core import new_observation

    store = RelateStore(tmp_path / "rollback.rl")
    try:
        case = store.get_case("CASE-AT")
        observation, claim, run, edges = new_observation(case, {
            "description": "Synthetic observation for a transactional integrity check.",
            "observed_at": "2026-11-12T18:22:00Z",
            "evidence_id": case["evidence"][0]["id"],
            "place_id": case["places"][0]["id"],
        })
        edges.append({"source": observation["id"], "target": "missing", "type": "SUPPORTED_BY"})
        with pytest.raises(ValueError, match="Expected one"):
            store.add_observation(case["id"], observation, claim, run, edges)
        assert store.get_case(case["id"]) == case
    finally:
        store.close()
