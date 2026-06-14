# Graph Report - CalcCommand  (2026-06-14)

## Corpus Check
- 67 files · ~500,488 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 247 nodes · 225 edges · 77 communities (73 shown, 4 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 21|Community 21]]

## God Nodes (most connected - your core abstractions)
1. `apiRequest()` - 18 edges
2. `calculateEMI()` - 8 edges
3. `trackEvent()` - 8 edges
4. `connectDB()` - 7 edges
5. `runAllTests()` - 6 edges
6. `disconnectDB()` - 5 edges
7. `runTests()` - 5 edges
8. `startServer()` - 4 edges
9. `calculateIncomeTax()` - 4 edges
10. `formatCurrency()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `startServer()` --calls--> `connectDB()`  [INFERRED]
  backend/server.js → backend/config/db.js
- `calculateAutoLoan()` --calls--> `calculateEMI()`  [INFERRED]
  src/formulas/loan.ts → src/formulas/investment.ts
- `calculatePersonalLoan()` --calls--> `calculateEMI()`  [INFERRED]
  src/formulas/loan.ts → src/formulas/investment.ts
- `calculateStudentLoan()` --calls--> `calculateEMI()`  [INFERRED]
  src/formulas/loan.ts → src/formulas/investment.ts
- `calculateMortgagePayoff()` --calls--> `calculateEMI()`  [INFERRED]
  src/formulas/loan.ts → src/formulas/investment.ts

## Communities (77 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.17
Nodes (13): connectDB(), disconnectDB(), resolveSrvUri(), withTimeout(), logTerminal(), request(), runTests(), generateSitemap() (+5 more)

### Community 1 - "Community 1"
Cohesion: 0.16
Nodes (7): calculateEMI(), generateAmortization(), calculateAutoLoan(), calculateMortgage(), calculateMortgagePayoff(), calculatePersonalLoan(), calculateStudentLoan()

### Community 2 - "Community 2"
Cohesion: 0.19
Nodes (11): calculateInflation(), convertCurrency(), handleSubmit(), handleBuyPremium(), handleDeleteCalculation(), loadData(), handleSendOtp(), handleSubmit() (+3 more)

### Community 3 - "Community 3"
Cohesion: 0.16
Nodes (5): AnimatedStatNumber(), KineticHeroH1(), RotatingTypography(), ScrollRevealSection(), SequentialLinesReveal()

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (7): getSessionId(), getUTMParams(), trackCalculation(), trackEvent(), trackPageView(), trackPDFDownload(), trackShare()

### Community 5 - "Community 5"
Cohesion: 0.18
Nodes (6): startServer(), getRedisClient(), initRedis(), initScheduler(), getCache(), setCache()

### Community 10 - "Community 10"
Cohesion: 0.53
Nodes (4): calculateCapitalGains(), calculateIncomeTax(), calculateSeTax(), calculateTakeHomePay()

### Community 11 - "Community 11"
Cohesion: 0.7
Nodes (4): applyMongooseMocks(), getFilePath(), readData(), writeData()

### Community 13 - "Community 13"
Cohesion: 0.6
Nodes (3): run(), unixPids(), windowsPids()

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `apiRequest()` connect `Community 2` to `Community 4`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `connectDB()` connect `Community 0` to `Community 5`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **Why does `startServer()` connect `Community 5` to `Community 0`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `apiRequest()` (e.g. with `convertCurrency()` and `calculateInflation()`) actually correct?**
  _`apiRequest()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `calculateEMI()` (e.g. with `calculateAutoLoan()` and `calculatePersonalLoan()`) actually correct?**
  _`calculateEMI()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `connectDB()` (e.g. with `startServer()` and `runTests()`) actually correct?**
  _`connectDB()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `runAllTests()` (e.g. with `connectDB()` and `disconnectDB()`) actually correct?**
  _`runAllTests()` has 2 INFERRED edges - model-reasoned connections that need verification._