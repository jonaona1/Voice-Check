"""
VoiceCheck - test the keyword spotter on tricky phrases
-------------------------------------------------------
Input : keyword_tests.csv   (columns: text, expected, group)
Output: output/keyword_test_results.csv, score per group in the terminal

Run:  python test_keywords.py
"""
import csv
import os
from collections import defaultdict

from keywords import decide, train_classifier

HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE, "output"), exist_ok=True)

model, _ = train_classifier(os.path.join(HERE, "phrases.csv"))
with open(os.path.join(HERE, "keyword_tests.csv"), encoding="utf-8-sig") as f:
    tests = list(csv.DictReader(f))

rows, per_group = [], defaultdict(lambda: [0, 0])
for t in tests:
    result, how = decide(t["text"], model)
    ok = result == t["expected"]
    per_group[t["group"]][0] += ok
    per_group[t["group"]][1] += 1
    rows.append([t["text"], t["expected"], result, ok, t["group"], how])

with open(os.path.join(HERE, "output", "keyword_test_results.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["text", "expected", "result", "correct", "group", "how"])
    w.writerows(rows)

print(f"{'Group':<16}{'Correct':>10}")
for g, (ok, n) in per_group.items():
    print(f"{g:<16}{ok:>6} of {n}")
total = sum(r[3] for r in rows)
print(f"{'TOTAL':<16}{total:>6} of {len(rows)}\n")

wrong = [r for r in rows if not r[3]]
print("Wrong answers:" if wrong else "No wrong answers.")
for text, exp, res, _, _, how in wrong:
    print(f'  "{text}"  expected={exp}  got={res}  ({how})')
print("\nFull results saved to output/keyword_test_results.csv")
