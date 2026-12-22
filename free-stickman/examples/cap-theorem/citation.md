Source: https://www.geeksforgeeks.org/system-design/cap-theorem-in-system-design/ (read 2026-12-22, "Last Updated 21 Nov 2026").
Used: C=linearizability, A=every non-failing node responds, P=keep working when nodes can't talk; S1/S2 X=10→20 worked example (CP rejects/delays, AP returns stale); banking vs social feed; CAP applies during partitions.
Omitted deliberately: CA/CP/AP database labels (config-dependent).
