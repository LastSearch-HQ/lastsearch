# Common tasks. Run `make help` for the list.
.PHONY: help eval eval-all eval-gate eval-test

help:
	@echo "make eval        run the verify evals against the hosted API (REST)"
	@echo "make eval-all    run them on REST, the Python SDK and the MCP server and compare"
	@echo "make eval-gate   same as eval-all, failing if a verdict changed or false-verified rose"
	@echo "make eval-test   offline checks of the eval kit and its fixtures"
	@echo "Set LASTSEARCH_API_KEY. Use LASTSEARCH_API_URL for a local engine."

eval:
	python -m evals

eval-all:
	python -m evals --surface all

eval-gate:
	python -m evals --surface all --gate --no-report

eval-test:
	python -m pytest evals/tests -q
