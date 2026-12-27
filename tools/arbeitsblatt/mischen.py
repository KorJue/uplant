"""Gemischte Reihenfolgen für Wortspeicher und Auswahllisten auf Arbeitsblättern.

Vorgabe des Projektinhabers, für alle Arbeitsblätter: Was zum Einsetzen oder Zuordnen angeboten wird, steht nie in der Reihenfolge
der Lösung — weder die Fachbegriffe zu Lückentexten noch eine Liste im Aufgabentext („ordnen, zusammenfassen …“). Benutzt von
ta-arbeitsblaetter.py (und damit von allen Physikblättern) und tm-arbeitsblaetter.py; geprüft von tests/test-wortspeicher.js.
"""
import html
import random


def _gleiche_folge(kasten, folge):
    """Stehen die Wörter der Folge im Kasten in derselben Reihenfolge? Ein einzelnes Wort hat keine."""
    platz = [kasten.index(b) for b in folge]
    return len(platz) > 1 and platz == sorted(platz)


def mische_begriffe(begriffe, folgen):
    """Die Fachbegriffe in einer Reihenfolge, die nichts verrät (Vorgabe des Projektinhabers). folgen sind die Lösungen je
    Lückentext oder Abbildung, in der Reihenfolge des Blatts. Verlangt wird:
      * In keinem Lückentext stehen die Lösungen im Kasten in der Reihenfolge der Lücken.
      * Lösungen zweier aufeinanderfolgender Lücken stehen im Kasten nicht nebeneinander — auch nicht vertauscht.
      * Der Kasten beginnt nicht mit der ersten und endet nicht mit der letzten Lösung.
      * Von allen Paaren zweier Lösungen steht etwa die Hälfte richtig herum: Auch rückwärts gelesen hilft der Kasten nicht.
    Gewürfelt wird mit festem Startwert, damit jeder Bau dasselbe Blatt ergibt."""
    loesungen = list(dict.fromkeys(b for f in folgen for b in f))
    alle = loesungen + [b for b in begriffe if b not in loesungen]
    assert sorted(alle) == sorted(begriffe), "Eine Lösung steht nicht bei den Fachbegriffen, oder ein Begriff steht doppelt"
    n = len(loesungen)
    nachbarn = {frozenset(x) for f in folgen for x in zip(f, f[1:])} | {frozenset(x) for x in zip(alle, alle[1:])}
    wuerfel = random.Random("|".join(alle))
    for _ in range(200000):
        kasten = alle[:]
        wuerfel.shuffle(kasten)
        if kasten[0] == loesungen[0] or kasten[-1] == loesungen[-1]:
            continue
        if any(frozenset(x) in nachbarn for x in zip(kasten, kasten[1:])) or any(_gleiche_folge(kasten, f) for f in folgen):
            continue
        platz = [kasten.index(b) for b in loesungen]
        richtig = sum(platz[i] < platz[j] for i in range(n) for j in range(i + 1, n)) / (n * (n - 1) / 2)
        if 0.4 <= richtig <= 0.6:
            return kasten
    raise AssertionError("Keine Reihenfolge der Fachbegriffe gefunden, die den Lücken nicht folgt")


def auswahl(loesung):
    """Eine Liste zum Auswählen im Aufgabentext, gemischt. loesung: die Einträge in der Reihenfolge, in der die Lösung sie nennt.
    Die Klasse „auswahl“ zeigt der Prüfung, was sie mit dem Lösungsblatt vergleichen muss."""
    assert len(loesung) >= 4, "Unter vier Einträgen gibt es keine Reihenfolge ohne Nachbarn aus der Lösung"
    return '<span class="auswahl">' + ", ".join(html.escape(e) for e in mische_begriffe(loesung, [loesung])) + "</span>"
