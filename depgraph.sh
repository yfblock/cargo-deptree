#!/usr/bin/env bash

cargo depgraph --build-deps \
  --exclude "arceos-httpserver" \
  --exclude "arceos-helloworld-myplat" \
  --exclude "arceos-httpclient" \
  --exclude "arceos-shell" \
  --exclude "arceos-helloworld" | dot -Tpng | kitten icat
