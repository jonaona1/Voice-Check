"""
VoiceCheck - keyword spotting (English)
---------------------------------------
Splits what the student said into separate words and looks for ONE of the
four keywords:  register, repeat, cancel, help.

  1 keyword found     -> that command (fast, no AI needed)
  0 keywords found    -> send the whole phrase to the SVM classifier
  2+ different found  -> "Unknown" (ask the student again)
  "not" + register    -> Cancel   ("don't register me")
  "not" + other word  -> Unknown  ("don't cancel", "I don't need help")
  question + keyword  -> Help     ("how do I register?")

Small mishearings are allowed ("registered", "repeats", "cancell"),
using difflib similarity between each word and each keyword.

Run:  python keywords.py
"""
import difflib
import re

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.svm import LinearSVC

KEYWORDS = {
    "register": "Register",
    "repeat": "Repeat",
    "cancel": "Cancel",
    "help": "Help",
}
SIMILARITY = 0.8   # 1.0 = exact word only; 0.8 allows 1-2 wrong letters
NEGATIONS = {"dont", "not", "no", "never"}
QUESTION_WORDS = {"how", "what", "where", "why"}


def split_words(text):
    """'Please, REGISTER me!' -> ['please', 'register', 'me']"""
    text = text.lower().replace("'", "").replace("’", "")
    return re.findall(r"[a-z]+", text)


def match_keyword(word):
    """Returns the command if `word` is (close to) a keyword, else None."""
    if len(word) < 3:              # too short to compare safely
        return None
    for kw, command in KEYWORDS.items():
        if word == kw or word.startswith(kw):          # 'registered', 'repeats'
            return command
        if difflib.SequenceMatcher(None, word, kw).ratio() >= SIMILARITY:
            return command
    return None


def spot_keywords(text):
    """Returns (command or None, list of (word, command) found)."""
    words = split_words(text)
    found = [(w, match_keyword(w)) for w in words]
    found = [(w, c) for w, c in found if c]
    commands = {c for _, c in found}

    negation = NEGATIONS & set(words)
    # "don't register" / "do not register" -> the student wants to stop
    if "Register" in commands and negation:
        return "Cancel", found + [(sorted(negation)[0], "negation")]
    # "don't cancel" / "I don't need help" -> unclear what they want, ask again
    if commands and negation:
        return "Unknown", found + [(sorted(negation)[0], "negation")]
    # "how do I register?" is a question -> the student needs Help
    if commands and words and words[0] in QUESTION_WORDS:
        return "Help", found
    if len(commands) == 1:
        return commands.pop(), found
    if len(commands) > 1:
        return "Unknown", found
    return None, found


def train_classifier(csv_path="phrases.csv"):
    df = pd.read_csv(csv_path, encoding="utf-8")
    df["text"] = df["text"].str.lower().str.strip()
    df = df.drop_duplicates(subset="text")
    model = make_pipeline(TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4)), LinearSVC())
    model.fit(df["text"], df["label"])
    return model, df


def decide(text, model):
    """Keyword first, classifier as the back-up. Returns (command, how)."""
    command, found = spot_keywords(text)
    if any(c == "negation" for _, c in found):
        return command, "keyword + negation: " + ", ".join(w for w, _ in found)
    if command == "Unknown":
        return "Unknown", "more than one keyword: " + ", ".join(w for w, _ in found)
    if command:
        return command, "keyword: " + ", ".join(w for w, _ in found)
    return model.predict([text.lower()])[0], "no keyword -> SVM classifier"


if __name__ == "__main__":
    model, df = train_classifier()

    # How many phrases in the dataset can be solved by a keyword alone?
    hits = correct = 0
    for text, label in zip(df["text"], df["label"]):
        command, _ = spot_keywords(text)
        if command and command != "Unknown":
            hits += 1
            correct += command == label
    print(f"Phrases with exactly one keyword: {hits} of {len(df)}")
    print(f"Keyword answer correct:           {correct} of {hits}\n")

    print("Type a phrase (empty line to quit):")
    while True:
        text = input("> ").strip()
        if not text:
            break
        command, how = decide(text, model)
        print(f"   -> {command}   ({how})")