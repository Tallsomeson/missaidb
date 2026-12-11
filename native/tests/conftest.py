import os
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

@pytest.fixture
def client(tmp_path,monkeypatch):
    monkeypatch.setenv('MISSAI_STORAGE','preview')
    monkeypatch.setenv('MISSAI_PREVIEW_PATH',str(tmp_path/'preview.json'))
    from app.main import app
    with TestClient(app) as value:yield value
