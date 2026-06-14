# Graph Report - backend  (2026-06-10)

## Corpus Check
- 46 files · ~34,466 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 85 nodes · 57 edges · 44 communities (41 shown, 3 thin omitted)
- Extraction: 82% EXTRACTED · 18% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]

## God Nodes (most connected - your core abstractions)
1. `connectDB()` - 6 edges
2. `runAllTests()` - 6 edges
3. `disconnectDB()` - 5 edges
4. `runTests()` - 5 edges
5. `startServer()` - 3 edges
6. `run()` - 3 edges
7. `generateSitemap()` - 3 edges
8. `seedTools()` - 3 edges
9. `initScheduler()` - 2 edges
10. `requireAdminHeader()` - 2 edges

## Surprising Connections (you probably didn't know these)
- `startServer()` --calls--> `connectDB()`  [INFERRED]
  server.js → config/db.js
- `runTests()` --calls--> `connectDB()`  [INFERRED]
  scratch/postmanRunner.js → config/db.js
- `runAllTests()` --calls--> `connectDB()`  [INFERRED]
  scripts/runTests.js → config/db.js
- `runTests()` --calls--> `disconnectDB()`  [INFERRED]
  scratch/postmanRunner.js → config/db.js
- `runAllTests()` --calls--> `disconnectDB()`  [INFERRED]
  scripts/runTests.js → config/db.js

## Communities (44 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.32
Nodes (4): connectDB(), disconnectDB(), generateSitemap(), seedTools()

### Community 5 - "Community 5"
Cohesion: 0.7
Nodes (4): extractCookies(), logTestResult(), request(), runAllTests()

### Community 6 - "Community 6"
Cohesion: 0.83
Nodes (3): logTerminal(), request(), runTests()

### Community 7 - "Community 7"
Cohesion: 0.83
Nodes (3): logTest(), request(), run()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `connectDB()` connect `Community 0` to `Community 3`, `Community 5`, `Community 6`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Why does `startServer()` connect `Community 3` to `Community 0`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Why does `runAllTests()` connect `Community 5` to `Community 0`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `connectDB()` (e.g. with `startServer()` and `runTests()`) actually correct?**
  _`connectDB()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `runAllTests()` (e.g. with `connectDB()` and `disconnectDB()`) actually correct?**
  _`runAllTests()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 4 inferred relationships involving `disconnectDB()` (e.g. with `runTests()` and `generateSitemap()`) actually correct?**
  _`disconnectDB()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `runTests()` (e.g. with `connectDB()` and `disconnectDB()`) actually correct?**
  _`runTests()` has 2 INFERRED edges - model-reasoned connections that need verification._