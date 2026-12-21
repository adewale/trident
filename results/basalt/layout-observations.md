# Flowchart SVG layout observations

Raw geometry measurements, not correctness verdicts or an overall quality ranking. Each metric compares the same assessed cases across every selected project. Counts of zero apply only to measured geometry; unassessed cases remain explicit.

Observer policy: `flowchart-svg-layout-v2`.

Sampled node/group/filled-marker contours and edge centerlines; measured text layout bounds; CSS pixels. Stroke width, self-crossings, marker-mid and pixel occlusion are not measured.

Crossings are transverse contacts between different edge centerlines; shared endpoints and tangencies are excluded. Shared and crowded parallel paths count edge pairs. Other overlap metrics count object pairs. Endpoint-node intersections exclude only the first/last 8 pixels of the route at the corresponding node. Parallel sections need at least 8 pixels of projected span and a gap below 7 pixels; shared-node terminal fans are exempt. Group containment and ordinary edge/frame crossings are allowed. Label overlaps concern text layout bounds, not pixel-level occlusion. Curves and node contours use bounded sampling; differences below the published tolerance are unresolved.

| Metric | Project | Version | Assessed / selected | Common cases | Count on common cases |
| --- | --- | --- | --- | --- | --- |
| crossings | adewale/agentic-mermaid | 0.6.0 | 63 / 72 | 0 | unassessed |
| crossings | dfadler/zombie-mermaid | 5.18.0 | 60 / 72 | 0 | unassessed |
| crossings | lukilabs/beautiful-mermaid | 1.1.3 | 57 / 72 | 0 | unassessed |
| crossings | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 0 | unassessed |
| crossings | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| crossings | obsidianmd/pele | 1.13.0 | 61 / 72 | 0 | unassessed |
| sharedPaths | adewale/agentic-mermaid | 0.6.0 | 63 / 72 | 0 | unassessed |
| sharedPaths | dfadler/zombie-mermaid | 5.18.0 | 60 / 72 | 0 | unassessed |
| sharedPaths | lukilabs/beautiful-mermaid | 1.1.3 | 57 / 72 | 0 | unassessed |
| sharedPaths | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 0 | unassessed |
| sharedPaths | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| sharedPaths | obsidianmd/pele | 1.13.0 | 61 / 72 | 0 | unassessed |
| crowdedParallelPaths | adewale/agentic-mermaid | 0.6.0 | 63 / 72 | 0 | unassessed |
| crowdedParallelPaths | dfadler/zombie-mermaid | 5.18.0 | 60 / 72 | 0 | unassessed |
| crowdedParallelPaths | lukilabs/beautiful-mermaid | 1.1.3 | 57 / 72 | 0 | unassessed |
| crowdedParallelPaths | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 0 | unassessed |
| crowdedParallelPaths | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| crowdedParallelPaths | obsidianmd/pele | 1.13.0 | 61 / 72 | 0 | unassessed |
| nodeOverlaps | adewale/agentic-mermaid | 0.6.0 | 68 / 72 | 0 | unassessed |
| nodeOverlaps | dfadler/zombie-mermaid | 5.18.0 | 67 / 72 | 0 | unassessed |
| nodeOverlaps | lukilabs/beautiful-mermaid | 1.1.3 | 62 / 72 | 0 | unassessed |
| nodeOverlaps | mermaid-js/mermaid | 12.3.0 | 64 / 72 | 0 | unassessed |
| nodeOverlaps | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| nodeOverlaps | obsidianmd/pele | 1.13.0 | 67 / 72 | 0 | unassessed |
| edgeNodeIntersections | adewale/agentic-mermaid | 0.6.0 | 63 / 72 | 0 | unassessed |
| edgeNodeIntersections | dfadler/zombie-mermaid | 5.18.0 | 60 / 72 | 0 | unassessed |
| edgeNodeIntersections | lukilabs/beautiful-mermaid | 1.1.3 | 57 / 72 | 0 | unassessed |
| edgeNodeIntersections | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 0 | unassessed |
| edgeNodeIntersections | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| edgeNodeIntersections | obsidianmd/pele | 1.13.0 | 61 / 72 | 0 | unassessed |
| edgeEndpointNodeIntersections | adewale/agentic-mermaid | 0.6.0 | 63 / 72 | 0 | unassessed |
| edgeEndpointNodeIntersections | dfadler/zombie-mermaid | 5.18.0 | 60 / 72 | 0 | unassessed |
| edgeEndpointNodeIntersections | lukilabs/beautiful-mermaid | 1.1.3 | 57 / 72 | 0 | unassessed |
| edgeEndpointNodeIntersections | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 0 | unassessed |
| edgeEndpointNodeIntersections | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| edgeEndpointNodeIntersections | obsidianmd/pele | 1.13.0 | 61 / 72 | 0 | unassessed |
| labelOverlaps | adewale/agentic-mermaid | 0.6.0 | 59 / 72 | 48 | 0 |
| labelOverlaps | dfadler/zombie-mermaid | 5.18.0 | 53 / 72 | 48 | 0 |
| labelOverlaps | lukilabs/beautiful-mermaid | 1.1.3 | 54 / 72 | 48 | 0 |
| labelOverlaps | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 48 | 0 |
| labelOverlaps | mermaid-js/mermaid@13 | 13.0.0 | 55 / 72 | 48 | 0 |
| labelOverlaps | obsidianmd/pele | 1.13.0 | 57 / 72 | 48 | 0 |
| edgeLabelIntersections | adewale/agentic-mermaid | 0.6.0 | 55 / 72 | 0 | unassessed |
| edgeLabelIntersections | dfadler/zombie-mermaid | 5.18.0 | 48 / 72 | 0 | unassessed |
| edgeLabelIntersections | lukilabs/beautiful-mermaid | 1.1.3 | 50 / 72 | 0 | unassessed |
| edgeLabelIntersections | mermaid-js/mermaid | 12.3.0 | 52 / 72 | 0 | unassessed |
| edgeLabelIntersections | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| edgeLabelIntersections | obsidianmd/pele | 1.13.0 | 51 / 72 | 0 | unassessed |
| labelNodeOverlaps | adewale/agentic-mermaid | 0.6.0 | 59 / 72 | 0 | unassessed |
| labelNodeOverlaps | dfadler/zombie-mermaid | 5.18.0 | 53 / 72 | 0 | unassessed |
| labelNodeOverlaps | lukilabs/beautiful-mermaid | 1.1.3 | 54 / 72 | 0 | unassessed |
| labelNodeOverlaps | mermaid-js/mermaid | 12.3.0 | 57 / 72 | 0 | unassessed |
| labelNodeOverlaps | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| labelNodeOverlaps | obsidianmd/pele | 1.13.0 | 56 / 72 | 0 | unassessed |
| edgeGroupTitleIntersections | adewale/agentic-mermaid | 0.6.0 | 63 / 72 | 0 | unassessed |
| edgeGroupTitleIntersections | dfadler/zombie-mermaid | 5.18.0 | 59 / 72 | 0 | unassessed |
| edgeGroupTitleIntersections | lukilabs/beautiful-mermaid | 1.1.3 | 56 / 72 | 0 | unassessed |
| edgeGroupTitleIntersections | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 0 | unassessed |
| edgeGroupTitleIntersections | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| edgeGroupTitleIntersections | obsidianmd/pele | 1.13.0 | 60 / 72 | 0 | unassessed |
| labelGroupBorderIntersections | adewale/agentic-mermaid | 0.6.0 | 59 / 72 | 45 | 0 |
| labelGroupBorderIntersections | dfadler/zombie-mermaid | 5.18.0 | 53 / 72 | 45 | 0 |
| labelGroupBorderIntersections | lukilabs/beautiful-mermaid | 1.1.3 | 54 / 72 | 45 | 0 |
| labelGroupBorderIntersections | mermaid-js/mermaid | 12.3.0 | 59 / 72 | 45 | 0 |
| labelGroupBorderIntersections | mermaid-js/mermaid@13 | 13.0.0 | 51 / 72 | 45 | 0 |
| labelGroupBorderIntersections | obsidianmd/pele | 1.13.0 | 57 / 72 | 45 | 0 |
| nodeGroupBorderIntersections | adewale/agentic-mermaid | 0.6.0 | 68 / 72 | 0 | unassessed |
| nodeGroupBorderIntersections | dfadler/zombie-mermaid | 5.18.0 | 66 / 72 | 0 | unassessed |
| nodeGroupBorderIntersections | lukilabs/beautiful-mermaid | 1.1.3 | 61 / 72 | 0 | unassessed |
| nodeGroupBorderIntersections | mermaid-js/mermaid | 12.3.0 | 64 / 72 | 0 | unassessed |
| nodeGroupBorderIntersections | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| nodeGroupBorderIntersections | obsidianmd/pele | 1.13.0 | 66 / 72 | 0 | unassessed |
| labelMarkerOverlaps | adewale/agentic-mermaid | 0.6.0 | 55 / 72 | 0 | unassessed |
| labelMarkerOverlaps | dfadler/zombie-mermaid | 5.18.0 | 4 / 72 | 0 | unassessed |
| labelMarkerOverlaps | lukilabs/beautiful-mermaid | 1.1.3 | 4 / 72 | 0 | unassessed |
| labelMarkerOverlaps | mermaid-js/mermaid | 12.3.0 | 52 / 72 | 0 | unassessed |
| labelMarkerOverlaps | mermaid-js/mermaid@13 | 13.0.0 | 0 / 72 | 0 | unassessed |
| labelMarkerOverlaps | obsidianmd/pele | 1.13.0 | 5 / 72 | 0 | unassessed |

Per-case contours, route samples, collision locations, observed partial counts and gap reasons are retained in `results.json`. Per-metric common case IDs are listed there. Compare the same observer policy, viewport and case selection; a lower count alone does not establish better semantics or a universally better layout.
