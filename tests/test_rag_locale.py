"""Offline RAG localization checks. No service credentials or requests."""
import importlib.util
import os
from pathlib import Path
import unittest
from unittest.mock import patch

path = Path(__file__).resolve().parents[1] / "slide" / "rag_server.py"
spec = importlib.util.spec_from_file_location("rag_server", path)
rag = importlib.util.module_from_spec(spec)
with patch.dict(os.environ, {"NVIDIA_API_KEY": ""}):
    spec.loader.exec_module(rag)


class RagLocaleTest(unittest.TestCase):
    def test_aliases(self):
        for query, term in [
            ("快速伸缩复合训练", "plyometric"), ("高尔基腱器官", "golgi"),
            ("運動單位與馬達單元", "motor unit"), ("抗阻训练", "resistance"),
            ("肌节", "sarcomere"), ("周期化", "periodization"),
        ]:
            with self.subTest(query=query):
                self.assertIn(term, rag.preprocess_query(query))

    @patch.object(rag.urllib.request, "urlopen", side_effect=AssertionError("unexpected external request"))
    def test_english_query_on_chinese_page(self, call):
        result = rag.generate_rag_answer("muscle spindle", locale="zh-CN")
        self.assertIn("教材检索结果", result["answer"])
        self.assertTrue(result["citations"])
        self.assertTrue(all(c["page"] for c in result["citations"]))
        call.assert_not_called()

    def test_language_explicit_and_legacy(self):
        self.assertIn("Textbook search result", rag.generate_rag_answer("抗阻训练", locale="en")["answer"])
        self.assertIn("教材检索结果", rag.generate_rag_answer("抗阻训练")["answer"])

    def test_empty_index_gracefully_reports_no_citations(self):
        with patch.object(rag, "rank_chunks", return_value=[]):
            result = rag.generate_rag_answer("SSC", locale="zh-CN")
        self.assertEqual(result["citations"], [])
        self.assertIn("相关章节", result["answer"])


if __name__ == "__main__":
    unittest.main()
