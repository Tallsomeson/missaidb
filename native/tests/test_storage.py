import os
from pathlib import Path
import pytest
from app.storage import PreviewStore,open_store
from app.core import new_review


def test_preview_survives_new_instance(tmp_path):
    path=tmp_path/'case.json'
    first=PreviewStore(path)
    claim=first.get_case('CASE-AT')['claims'][0]
    first.upsert_review('CASE-AT',new_review('CASE-AT',claim['id'],'DISPUTED','The direct record is not an independent report.'))
    second=PreviewStore(path)
    assert len(second.get_case('CASE-AT')['reviews'])==1
    assert second.get_case('CASE-AT')['claims'][0]['status']=='DISPUTED'


def test_explicit_relate_mode_cannot_silently_fallback(monkeypatch,tmp_path):
    monkeypatch.setenv('MISSAI_STORAGE','relate')
    monkeypatch.setenv('MISSAI_RELATE_PATH',str(tmp_path/'test.rl'))
    try:import relate
    except ImportError:
        with pytest.raises(RuntimeError,match='REQUIRED'):
            open_store()
    else:
        store=open_store()
        assert store.backend.startswith('RELATE')
        store.close()


def test_unknown_storage_mode_rejected(monkeypatch):
    monkeypatch.setenv('MISSAI_STORAGE','fake-relate')
    with pytest.raises(ValueError):open_store()
