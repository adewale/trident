# Final follow-up measurements

Final data only: 27 projects; 174 timed passes (153 full cohort + 18 Agentic counterfactual + 3 old Latias). Documentation completion counts 1,338 accepted inputs.

## Agentic artifacts

| Artifact | SVG / PNG / terminal completion | Fidelity passes / population | Native failures | Verified refusals | Confirmed absences | Unassessed |
|---|---|---|---|---|---|---|
| compatibility 0.5.7 @e78e68a | 1338 / 1338 / 1338 | 2917 / 3327 | 137 | 116 | 146 | 11 |
| frozen-head 0.5.7 @927b907 | 1332 / 1332 / 1332 | 2917 / 3327 | 137 | 116 | 146 | 11 |
| stable 0.5.6 | 1066 / 1066 / 1068 | 2309 / 3327 | 109 | 708 | 197 | 4 |

Compatibility is local source, not a published release or upstream HEAD. Drawing counterfactual values are labeled historical in the JSON.

## Exact common-scope Fidelity transitions

Compared on 3327 fresh scored callbacks, aligned by file and ordinal and checked against reference names. Official per-variant populations are compatibility: 3327; frozen-head: 3327; stable: 3327.

### stable → frozen-head

Previous passes retained: 2309; previous passes lost: 0. Exact lost-pass identities and reasons are retained in JSON.

| Transition | Callbacks |
|---|---:|
| passed -> passed | 2309 |
| verified-refusal -> verified-refusal | 116 |
| confirmed-absence -> confirmed-absence | 112 |
| failed -> failed | 64 |
| verified-refusal -> passed | 482 |
| verified-refusal -> confirmed-absence | 34 |
| confirmed-absence -> passed | 81 |
| verified-refusal -> failed | 72 |
| failed -> passed | 45 |
| confirmed-absence -> failed | 1 |
| confirmed-absence -> unassessed | 3 |
| verified-refusal -> unassessed | 4 |
| unassessed -> unassessed | 4 |

### frozen-head → compatibility

Previous passes retained: 2917; previous passes lost: 0. Exact lost-pass identities and reasons are retained in JSON.

| Transition | Callbacks |
|---|---:|
| passed -> passed | 2917 |
| verified-refusal -> verified-refusal | 116 |
| confirmed-absence -> confirmed-absence | 146 |
| failed -> failed | 137 |
| unassessed -> unassessed | 11 |

## Original 180 callbacks

| Final disposition | Callbacks |
|---|---:|
| confirmed-absence | 39 |
| passed | 128 |
| failed | 5 |
| unassessed | 8 |

This is the fixed original cohort, distinct from any change to the final fresh scored population.

### The original 84 binding gaps

| Final disposition | Callbacks |
|---|---:|
| passed | 80 |
| failed | 4 |

## Whole cohort

| Project | Accepted completion SVG / PNG / terminal | Drawing correct by format | Fidelity pass / known nonpass / unassessed |
|---|---|---|---|
| 1jehuang/mermaid-rs-renderer | 1304 / 1306 / — | svg 108/127 | 1482 / 1805 / 40 |
| AlexanderGrooff/mermaid-ascii | — / — / 399 | terminal 78/127 | 717 / 2607 / 3 |
| Dicklesworthstone/frankenmermaid | 1179 / 1175 / 1334 | svg 109/127; terminal 110/127 | 1771 / 1498 / 58 |
| KlangHaus/vitepress-plugin-diagram | 396 / 396 / — | svg 41/127 | 144 / 3173 / 10 |
| Latias94/merman | 1338 / 1338 / 1118 | svg 101/127; terminal 121/127 | 3018 / 273 / 36 |
| Mootikins/figurehead-rs | — / — / 406 | terminal 47/127 | 362 / 2965 / 0 |
| Yassimba/loom | — / — / 743 | terminal 103/127 | not-applicable |
| adewale/agentic-mermaid | 1338 / 1338 / 1338 | svg 126/127; terminal 126/127 | 2917 / 399 / 11 |
| anomalyco/opencode | — / — / 254 | terminal 81/127 | 127 / 3191 / 9 |
| crabtalk/bezel | 1306 / 1306 / — | svg 125/127 | 3141 / 167 / 19 |
| crafter-station/mermaid | 508 / 508 / 534 | svg 66/127; terminal 59/127 | 229 / 3090 / 8 |
| dfadler/zombie-mermaid | 1118 / 1118 / 1118 | svg 120/127; terminal 120/127 | 1217 / 1971 / 139 |
| emtyty/merslim | 698 / 698 / 538 | svg 76/127; terminal 63/127 | 318 / 2993 / 16 |
| evangwt/xmermaid | 680 / 680 / — | svg 98/127 | 896 / 2399 / 32 |
| fasouto/termaid | — / — / 904 | terminal 117/127 | 1304 / 1234 / 789 |
| kais-radwan/ascii-mermaid | — / — / 555 | terminal 76/127 | 355 / 2961 / 11 |
| kitlangton/merman | — / — / 181 | terminal 64/127 | 59 / 3264 / 4 |
| lukilabs/beautiful-mermaid | 511 / 511 / 507 | svg 92/127; terminal 83/127 | 237 / 3089 / 1 |
| mermaid-js/mermaid | 1338 / 1338 / — | svg 123/127 | 3327 / 0 / 0 |
| obsidianmd/pele | 1306 / 1306 / — | svg 125/127 | 3134 / 175 / 18 |
| orestesgaolin/mermaid | 1114 / 1114 / — | svg 117/127 | 1970 / 1346 / 11 |
| pub:mermaid_flutter | — / 1114 / — | png 59/127 | 1970 / 1346 / 11 |
| sandyyst/dsh-plugin-mermaid-gb-svg | 382 / 382 / — | svg 57/127 | 127 / 3199 / 1 |
| spacedock-dev/mermaidtext | — / — / 473 | terminal 88/127 | not-applicable |
| tariqshams/mermaidtui | — / — / 23 | terminal 13/127 | 0 / 3323 / 4 |
| wevm/ondine | 1306 / 1306 / 1306 | svg 124/127; terminal 116/127 | 303 / 3019 / 5 |
| xai-org/grok-build | — / — / 473 | terminal 88/127 | not-applicable |

## Timing repeats and boundaries

All values below are milliseconds for whole documentation passes, including failed calls. Successful work differs; these are not speed ratios. Each actual repeat and its accepted completion count is retained in JSON.

| Artifact/project | Format | Three actual totalMs repeats | Median | Range | Boundary kind |
|---|---|---|---|---|---|
| 1jehuang/mermaid-rs-renderer | svg | 11121.463190000155 / 10969.536850000033 / 11135.26560399949 | 11121.463190000155 | 10969.536850000033–11135.26560399949 | fresh-process: native CLI svg; process startup included |
| 1jehuang/mermaid-rs-renderer | png | 31184.85596400086 / 32165.59758700145 / 31502.232500999584 | 31502.232500999584 | 31184.85596400086–32165.59758700145 | fresh-process: native CLI png; process startup included |
| AlexanderGrooff/mermaid-ascii | terminal | 10468.266295999943 / 10666.591019999985 / 10039.469198999803 | 10468.266295999943 | 10039.469198999803–10666.591019999985 | fresh-process: public CLI terminal; process startup included |
| Dicklesworthstone/frankenmermaid | svg | 1032.8000003099442 / 1060.2000001519918 / 986.8999999985099 | 1032.8000003099442 | 986.8999999985099–1060.2000001519918 | persistent-api: Chromium public SVG API |
| Dicklesworthstone/frankenmermaid | png | 15567.500000074506 / 14571.900000035763 / 14752.800000227988 | 14752.800000227988 | 14571.900000035763–15567.500000074506 | persistent-api: Chromium SVG API + canvas PNG conversion |
| Dicklesworthstone/frankenmermaid | terminal | 2327.4770899998985 / 2303.8017059998383 / 2535.4766679998575 | 2327.4770899998985 | 2303.8017059998383–2535.4766679998575 | fresh-process: public CLI terminal; process startup included |
| KlangHaus/vitepress-plugin-diagram | svg | 82.89999990910292 / 93.40000003576279 / 78.5999999716878 | 82.89999990910292 | 78.5999999716878–93.40000003576279 | persistent-api: Chromium public SVG API |
| KlangHaus/vitepress-plugin-diagram | png | 1751.8999999910593 / 1700.9000000059605 / 1821.9000000357628 | 1751.8999999910593 | 1700.9000000059605–1821.9000000357628 | persistent-api: Chromium SVG API + canvas PNG conversion |
| Latias94/merman | svg | 1918.6999999806285 / 1854.8999999389052 / 1865.8000001087785 | 1865.8000001087785 | 1854.8999999389052–1918.6999999806285 | persistent-api: Chromium public SVG API |
| Latias94/merman | png | 12606.099999837577 / 12416.100000098348 / 12371.400000065565 | 12416.100000098348 | 12371.400000065565–12606.099999837577 | persistent-api: Chromium SVG API + canvas PNG conversion |
| Latias94/merman | terminal | 6152.150081000058 / 5850.8837000002095 / 5399.917225999874 | 5850.8837000002095 | 5399.917225999874–6152.150081000058 | fresh-process: public CLI terminal; process startup included |
| Mootikins/figurehead-rs | terminal | 29023.96915499968 / 31513.924557000166 / 26181.7946899994 | 29023.96915499968 | 26181.7946899994–31513.924557000166 | fresh-process: public CLI terminal; process startup included |
| Yassimba/loom | terminal | 377.1679530000006 / 337.2791649999974 / 346.63228399999974 | 346.63228399999974 | 337.2791649999974–377.1679530000006 | persistent-api: persistent Bun public terminal API |
| adewale/agentic-mermaid | svg | 4325.500000052154 / 4383.700000032783 / 4165.80000000447 | 4325.500000052154 | 4165.80000000447–4383.700000032783 | persistent-api: Chromium public SVG API |
| adewale/agentic-mermaid | png | 14175.000000141561 / 14290.40000000596 / 14427.400000184774 | 14290.40000000596 | 14175.000000141561–14427.400000184774 | persistent-api: Chromium SVG API + canvas PNG conversion |
| adewale/agentic-mermaid | terminal | 4167.698513999997 / 4107.2384629999915 / 4376.211300999996 | 4167.698513999997 | 4107.2384629999915–4376.211300999996 | persistent-api: persistent Node public terminal API |
| anomalyco/opencode | terminal | 583.9822050000005 / 675.0754700000027 / 604.5600260000032 | 604.5600260000032 | 583.9822050000005–675.0754700000027 | persistent-api: persistent Bun public terminal API |
| crabtalk/bezel | svg | 293.399999961257 / 278.6000000089407 / 259.69999996572733 | 278.6000000089407 | 259.69999996572733–293.399999961257 | persistent-api: Chromium public SVG API |
| crabtalk/bezel | png | 7375.299999982119 / 7208.200000144541 / 7075.2000001221895 | 7208.200000144541 | 7075.2000001221895–7375.299999982119 | persistent-api: Chromium SVG API + canvas PNG conversion |
| crafter-station/mermaid | svg | 389.0000000447035 / 309.0999999344349 / 258.6000000759959 | 309.0999999344349 | 258.6000000759959–389.0000000447035 | persistent-api: Chromium public SVG API |
| crafter-station/mermaid | png | 4387.700000025332 / 3937.1999999284744 / 4255.499999985099 | 4255.499999985099 | 3937.1999999284744–4387.700000025332 | persistent-api: Chromium SVG API + canvas PNG conversion |
| crafter-station/mermaid | terminal | 163.72159699999963 / 156.83279099999942 / 144.1569410000021 | 156.83279099999942 | 144.1569410000021–163.72159699999963 | persistent-api: persistent Node public terminal API |
| dfadler/zombie-mermaid | svg | 1599.4000001475215 / 1803.899999909103 / 1677.599999986589 | 1677.599999986589 | 1599.4000001475215–1803.899999909103 | persistent-api: Chromium public SVG API |
| dfadler/zombie-mermaid | png | 9203.900000169873 / 8810.499999783933 / 8711.999999940395 | 8810.499999783933 | 8711.999999940395–9203.900000169873 | persistent-api: Chromium SVG API + canvas PNG conversion |
| dfadler/zombie-mermaid | terminal | 2101.747528 / 2096.5689989999887 / 2232.534374000003 | 2101.747528 | 2096.5689989999887–2232.534374000003 | persistent-api: persistent Node public terminal API |
| emtyty/merslim | svg | 21702.799999922514 / 21682.200000070035 / 21569.999999918044 | 21682.200000070035 | 21569.999999918044–21702.799999922514 | persistent-api: Chromium public SVG API |
| emtyty/merslim | png | 25004.399999812245 / 24946.199999809265 / 24847.300000153482 | 24946.199999809265 | 24847.300000153482–25004.399999812245 | persistent-api: Chromium public PNG API |
| emtyty/merslim | terminal | 593.3498970000012 / 511.5937489999989 / 571.3090269999981 | 571.3090269999981 | 511.5937489999989–593.3498970000012 | persistent-api: persistent Node public terminal API |
| evangwt/xmermaid | svg | 476.4000000357628 / 433.09999986737967 / 466.40000005811453 | 466.40000005811453 | 433.09999986737967–476.4000000357628 | persistent-api: Chromium public SVG API |
| evangwt/xmermaid | png | 3236.1000000685453 / 3423.89999999851 / 3358.700000010431 | 3358.700000010431 | 3236.1000000685453–3423.89999999851 | persistent-api: Chromium SVG API + canvas PNG conversion |
| fasouto/termaid | terminal | 483.23698808962945 / 500.71553291491 / 555.1109441876179 | 500.71553291491 | 483.23698808962945–555.1109441876179 | persistent-api: persistent Python public terminal API |
| kais-radwan/ascii-mermaid | terminal | 147.27582600000096 / 153.32924200000033 / 156.89135700000037 | 153.32924200000033 | 147.27582600000096–156.89135700000037 | persistent-api: persistent Node public terminal API |
| kitlangton/merman | terminal | 119.31672999999942 / 95.35366799999905 / 125.78500399999955 | 119.31672999999942 | 95.35366799999905–125.78500399999955 | persistent-api: persistent Bun public terminal API |
| lukilabs/beautiful-mermaid | svg | 1054.7000001221895 / 1006.8999999165535 / 912.2999999299645 | 1006.8999999165535 | 912.2999999299645–1054.7000001221895 | persistent-api: Chromium public SVG API |
| lukilabs/beautiful-mermaid | png | 2969.100000038743 / 2974.999999985099 / 2996.7999998256564 | 2974.999999985099 | 2969.100000038743–2996.7999998256564 | persistent-api: Chromium SVG API + canvas PNG conversion |
| lukilabs/beautiful-mermaid | terminal | 214.03981700000026 / 165.82028599999865 / 178.96387600000025 | 178.96387600000025 | 165.82028599999865–214.03981700000026 | persistent-api: persistent Node public terminal API |
| mermaid-js/mermaid | svg | 33378.39999998361 / 33753.40000001341 / 33128.800000205636 | 33378.39999998361 | 33128.800000205636–33753.40000001341 | persistent-api: Chromium public SVG API |
| mermaid-js/mermaid | png | 52260.400000065565 / 53675.50000014901 / 54125.699999928474 | 53675.50000014901 | 52260.400000065565–54125.699999928474 | persistent-api: Chromium SVG API + canvas PNG conversion |
| obsidianmd/pele | svg | 462.7999998405576 / 485.60000003129244 / 474.99999985843897 | 474.99999985843897 | 462.7999998405576–485.60000003129244 | persistent-api: Chromium public SVG API |
| obsidianmd/pele | png | 7152.899999909103 / 6847.400000266731 / 6872.599999934435 | 6872.599999934435 | 6847.400000266731–7152.899999909103 | persistent-api: Chromium SVG API + canvas PNG conversion |
| orestesgaolin/mermaid | svg | 818.4000000283122 / 785.2000000327826 / 833.0000000596046 | 818.4000000283122 | 785.2000000327826–833.0000000596046 | persistent-api: Chromium public SVG API |
| orestesgaolin/mermaid | png | 6779.399999938905 / 6681.29999999702 / 6830.700000032783 | 6779.399999938905 | 6681.29999999702–6830.700000032783 | persistent-api: Chromium SVG API + canvas PNG conversion |
| pub:mermaid_flutter | png | 21716.747000000043 / 21754.05300000005 / 21854.61100000003 | 21754.05300000005 | 21716.747000000043–21854.61100000003 | persistent-api: native Flutter renderToPng API; app startup excluded |
| sandyyst/dsh-plugin-mermaid-gb-svg | svg | 157.1999999731779 / 165.79999984055758 / 165.29999997466803 | 165.29999997466803 | 157.1999999731779–165.79999984055758 | persistent-api: Chromium public SVG API |
| sandyyst/dsh-plugin-mermaid-gb-svg | png | 5023.400000140071 / 5069.099999964237 / 4852.000000201166 | 5023.400000140071 | 4852.000000201166–5069.099999964237 | persistent-api: Chromium SVG API + canvas PNG conversion |
| spacedock-dev/mermaidtext | terminal | 2539.9985339998384 / 2242.276337000105 / 1818.570666000276 | 2242.276337000105 | 1818.570666000276–2539.9985339998384 | fresh-process: public CLI terminal; process startup included |
| tariqshams/mermaidtui | terminal | 13.9053790000005 / 18.714838999999998 / 100.02872299999771 | 18.714838999999998 | 13.9053790000005–100.02872299999771 | persistent-api: persistent Node public parseMermaid → computeLayout → renderGraph; errors propagate |
| wevm/ondine | svg | 238.19999998807907 / 237.3999999910593 / 221.99999993294477 | 237.3999999910593 | 221.99999993294477–238.19999998807907 | persistent-api: Chromium public SVG API |
| wevm/ondine | png | 6755.500000037253 / 6817.399999961257 / 6898.399999842048 | 6817.399999961257 | 6755.500000037253–6898.399999842048 | persistent-api: Chromium SVG API + canvas PNG conversion |
| wevm/ondine | terminal | 198404.6260260004 / 199165.0371820004 / 195785.189998999 | 198404.6260260004 | 195785.189998999–199165.0371820004 | fresh-process: public CLI terminal; process startup included |
| xai-org/grok-build | terminal | 1641.9466610018862 / 1630.6202220013365 / 1737.319003002951 | 1641.9466610018862 | 1630.6202220013365–1737.319003002951 | fresh-process: public CLI terminal; process startup included |
| Agentic frozen-head | svg | 4205.700000151992 / 4208.700000099838 / 4075.7000001072884 | 4205.700000151992 | 4075.7000001072884–4208.700000099838 | persistent-api: Chromium public SVG API |
| Agentic frozen-head | png | 13980.299999892712 / 13804.699999846518 / 14255.999999970198 | 13980.299999892712 | 13804.699999846518–14255.999999970198 | persistent-api: Chromium SVG API + canvas PNG conversion |
| Agentic frozen-head | terminal | 4406.689125000004 / 4165.167316999986 / 4138.147235999989 | 4165.167316999986 | 4138.147235999989–4406.689125000004 | persistent-api: persistent Node public terminal API |
| Agentic stable | svg | 5219.700000263751 / 4921.19999999553 / 5036.000000104308 | 5036.000000104308 | 4921.19999999553–5219.700000263751 | persistent-api: Chromium public SVG API |
| Agentic stable | png | 12539.800000071526 / 12858.100000113249 / 12625.800000146031 | 12625.800000146031 | 12539.800000071526–12858.100000113249 | persistent-api: Chromium SVG API + canvas PNG conversion |
| Agentic stable | terminal | 5552.941477000019 / 5324.955999000003 / 5078.243571000027 | 5324.955999000003 | 5078.243571000027–5552.941477000019 | persistent-api: persistent Node public terminal API |
| Latias 0.10.0, updated observer | terminal | 5061.297175000007 / 4700.772203000015 / 4693.681062000003 | 4700.772203000015 | 4693.681062000003–5061.297175000007 | fresh-process: public CLI terminal; process startup included |

## Latias under the same corrected observer

Old 0.10.0 terminal: 798/1338; current 0.11.0: 1118/1338. This fresh comparison replaces interpretation of the historical admission false positives.

## Blocked execution

```json
{
  "davebench": [],
  "drawing": [],
  "fidelity": {
    "compatibility": [],
    "frozen-head": [],
    "stable": []
  },
  "counterfactualDavebench": {
    "frozen-head": [],
    "stable": []
  },
  "oldLatias": []
}
```

- Native PNG Drawing uses its OCR presence-only profile; unread labels remain unknown. Drawing does not certify all geometry.
- Times are actual three-repeat full-pass totals including failures and rejected inputs; no equal-success-work speed ratios are inferred.
- CLI process startup and persistent API boundaries differ; PNG conversion provenance is retained.
- Official Fidelity scores use existing fidelityScoring; callback transitions separately name a common fresh scope and never assume prior passes are retained.
- Frozen/released Agentic Drawing observations are explicitly historical; the fresh full Drawing run measures the local compatibility artifact.
