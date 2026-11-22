"""Builds public_claims.json: public facts with known labels, for checking web verification.

Run:  python evals/fixtures/build_public_claims.py
Each pair is a well-established fact and a version of it with one detail changed.
The last group are claims no public source can settle; the right answer for those is "unverifiable".
Facts were chosen to be stable over time (no records that can be broken, no office holders).
"""
import json, os

PAIRS = [
    # geography
    ("The capital of Australia is Canberra.", "The capital of Australia is Sydney."),
    ("The capital of Canada is Ottawa.", "The capital of Canada is Toronto."),
    ("The capital of Brazil is Brasília.", "The capital of Brazil is Rio de Janeiro."),
    ("The capital of Turkey is Ankara.", "The capital of Turkey is Istanbul."),
    ("The capital of Japan is Tokyo.", "The capital of Japan is Kyoto."),
    ("The capital of New Zealand is Wellington.", "The capital of New Zealand is Auckland."),
    ("The capital of South Korea is Seoul.", "The capital of South Korea is Busan."),
    ("The capital of Egypt is Cairo.", "The capital of Egypt is Alexandria."),
    ("The capital of Kenya is Nairobi.", "The capital of Kenya is Mombasa."),
    ("The capital of Argentina is Buenos Aires.", "The capital of Argentina is Córdoba."),
    ("The official height of Mount Everest is 8,848.86 metres.", "The official height of Mount Everest is 8,484.86 metres."),
    ("The Nile flows into the Mediterranean Sea.", "The Nile flows into the Red Sea."),
    ("The Amazon River flows into the Atlantic Ocean.", "The Amazon River flows into the Pacific Ocean."),
    ("Lake Baikal is the deepest lake in the world.", "Lake Superior is the deepest lake in the world."),
    ("The Sahara is the largest hot desert in the world.", "The Gobi is the largest hot desert in the world."),
    ("The Danube flows into the Black Sea.", "The Danube flows into the Baltic Sea."),
    ("Greenland is the largest island in the world.", "Madagascar is the largest island in the world."),
    ("The Pacific Ocean is the largest ocean on Earth.", "The Atlantic Ocean is the largest ocean on Earth."),
    ("Russia is the largest country in the world by area.", "Canada is the largest country in the world by area."),
    ("Vatican City is the smallest country in the world by area.", "Monaco is the smallest country in the world by area."),
    ("The Mariana Trench is in the Pacific Ocean.", "The Mariana Trench is in the Atlantic Ocean."),
    ("K2 is the second-highest mountain on Earth.", "Kangchenjunga is the second-highest mountain on Earth."),
    ("The Great Barrier Reef lies off the coast of Queensland, Australia.", "The Great Barrier Reef lies off the coast of Western Australia."),
    ("The Strait of Gibraltar separates Spain from Morocco.", "The Strait of Gibraltar separates Spain from Algeria."),
    ("The Taj Mahal is in Agra, India.", "The Taj Mahal is in Jaipur, India."),
    # science
    ("The chemical formula of water is H2O.", "The chemical formula of water is H2O2."),
    ("The speed of light in a vacuum is 299,792,458 metres per second.", "The speed of light in a vacuum is 299,792,458 kilometres per second."),
    ("The atomic number of carbon is 6.", "The atomic number of carbon is 8."),
    ("The atomic number of oxygen is 8.", "The atomic number of oxygen is 6."),
    ("The chemical symbol for gold is Au.", "The chemical symbol for gold is Ag."),
    ("The chemical symbol for sodium is Na.", "The chemical symbol for sodium is So."),
    ("The chemical symbol for iron is Fe.", "The chemical symbol for iron is Ir."),
    ("Helium is the second element in the periodic table.", "Helium is the third element in the periodic table."),
    ("Watson and Crick described the double-helix structure of DNA in 1953.", "Watson and Crick described the double-helix structure of DNA in 1963."),
    ("The adult human body has 206 bones.", "The adult human body has 208 bones."),
    ("Light from the Sun takes about 8 minutes to reach Earth.", "Light from the Sun takes about 8 hours to reach Earth."),
    ("Earth takes about 365.25 days to orbit the Sun.", "Earth takes about 265.25 days to orbit the Sun."),
    ("The Moon orbits Earth about every 27.3 days.", "The Moon orbits Earth about every 37.3 days."),
    ("Absolute zero is −273.15 degrees Celsius.", "Absolute zero is −373.15 degrees Celsius."),
    ("Water boils at 100 degrees Celsius at sea-level pressure.", "Water boils at 90 degrees Celsius at sea-level pressure."),
    ("Jupiter is the largest planet in the Solar System.", "Saturn is the largest planet in the Solar System."),
    ("Mercury is the closest planet to the Sun.", "Venus is the closest planet to the Sun."),
    ("Mars has two moons, Phobos and Deimos.", "Mars has three moons."),
    ("The Milky Way is a barred spiral galaxy.", "The Milky Way is an elliptical galaxy."),
    ("Alexander Fleming discovered penicillin in 1928.", "Alexander Fleming discovered penicillin in 1938."),
    ("Marie Curie won Nobel Prizes in Physics and in Chemistry.", "Marie Curie won Nobel Prizes in Physics and in Medicine."),
    ("The 1921 Nobel Prize in Physics was awarded to Albert Einstein.", "The 1931 Nobel Prize in Physics was awarded to Albert Einstein."),
    ("Pi is approximately 3.14159.", "Pi is approximately 3.41159."),
    ("Pure water at 25 degrees Celsius has a pH of 7.", "Pure water at 25 degrees Celsius has a pH of 9."),
    ("Sound travels at about 343 metres per second in air at 20 degrees Celsius.", "Sound travels at about 3,430 metres per second in air at 20 degrees Celsius."),
    ("Insulin is produced in the pancreas.", "Insulin is produced in the liver."),
    ("The human heart has four chambers.", "The human heart has three chambers."),
    ("Plants release oxygen during photosynthesis.", "Plants release nitrogen during photosynthesis."),
    ("Diamond is a form of carbon.", "Diamond is a form of silicon."),
    ("The SI unit of electric current is the ampere.", "The SI unit of electric current is the volt."),
    ("Humans normally have 23 pairs of chromosomes.", "Humans normally have 24 pairs of chromosomes."),
    # history
    ("World War II ended in 1945.", "World War II ended in 1946."),
    ("The Berlin Wall fell in 1989.", "The Berlin Wall fell in 1991."),
    ("Apollo 11 landed on the Moon in July 1969.", "Apollo 11 landed on the Moon in July 1968."),
    ("Neil Armstrong was the first person to walk on the Moon.", "Buzz Aldrin was the first person to walk on the Moon."),
    ("The United States Declaration of Independence was adopted in 1776.", "The United States Declaration of Independence was adopted in 1786."),
    ("The French Revolution began in 1789.", "The French Revolution began in 1799."),
    ("The Titanic sank in 1912.", "The Titanic sank in 1921."),
    ("The Wright brothers made their first powered flight in 1903.", "The Wright brothers made their first powered flight in 1913."),
    ("Magna Carta was sealed in 1215.", "Magna Carta was sealed in 1315."),
    ("Nelson Mandela became President of South Africa in 1994.", "Nelson Mandela became President of South Africa in 1984."),
    ("India became independent from British rule in 1947.", "India became independent from British rule in 1950."),
    ("The Soviet Union was dissolved in 1991.", "The Soviet Union was dissolved in 1989."),
    ("The Chernobyl disaster happened in 1986.", "The Chernobyl disaster happened in 1968."),
    ("Euro banknotes and coins entered circulation in 2002.", "Euro banknotes and coins entered circulation in 1992."),
    ("Christopher Columbus first reached the Americas in 1492.", "Christopher Columbus first reached the Americas in 1592."),
    ("The Great Fire of London happened in 1666.", "The Great Fire of London happened in 1766."),
    ("The United Nations was founded in 1945.", "The United Nations was founded in 1955."),
    ("The first modern Olympic Games were held in Athens in 1896.", "The first modern Olympic Games were held in Paris in 1896."),
    ("Sputnik 1 was launched in 1957.", "Sputnik 1 was launched in 1967."),
    ("The Eiffel Tower was completed in 1889.", "The Eiffel Tower was completed in 1899."),
    ("The Statue of Liberty was a gift from France to the United States.", "The Statue of Liberty was a gift from Britain to the United States."),
    ("William Shakespeare was born in Stratford-upon-Avon.", "William Shakespeare was born in London."),
    ("The Rosetta Stone is held in the British Museum.", "The Rosetta Stone is held in the Louvre."),
    # technology
    ("Apple was founded in 1976.", "Apple was founded in 1986."),
    ("Google was founded in 1998.", "Google was founded in 2001."),
    ("Microsoft was founded by Bill Gates and Paul Allen.", "Microsoft was founded by Bill Gates and Steve Ballmer."),
    ("The first iPhone was released in 2007.", "The first iPhone was released in 2005."),
    ("Tim Berners-Lee invented the World Wide Web.", "Vint Cerf invented the World Wide Web."),
    ("Linus Torvalds first released the Linux kernel in 1991.", "Linus Torvalds first released the Linux kernel in 2001."),
    ("The Python programming language was created by Guido van Rossum.", "The Python programming language was created by James Gosling."),
    ("The Bitcoin white paper was published in 2008.", "The Bitcoin white paper was published in 2012."),
    ("Jeff Bezos founded Amazon in 1994.", "Jeff Bezos founded Amazon in 2004."),
    ("Wikipedia was launched in 2001.", "Wikipedia was launched in 1995."),
    ("Facebook was launched in 2004.", "Facebook was launched in 2008."),
    ("HTTP status code 404 means Not Found.", "HTTP status code 404 means Forbidden."),
    ("A byte consists of 8 bits.", "A byte consists of 10 bits."),
    ("JavaScript was created by Brendan Eich.", "JavaScript was created by Bjarne Stroustrup."),
    ("Linus Torvalds created Git in 2005.", "Linus Torvalds created Git in 2015."),
    # arts and general
    ("Pride and Prejudice was written by Jane Austen.", "Pride and Prejudice was written by Charlotte Brontë."),
    ("Nineteen Eighty-Four was written by George Orwell.", "Nineteen Eighty-Four was written by Aldous Huxley."),
    ("The Mona Lisa was painted by Leonardo da Vinci.", "The Mona Lisa was painted by Michelangelo."),
    ("Hamlet was written by William Shakespeare.", "Hamlet was written by Christopher Marlowe."),
    ("Beethoven composed nine symphonies.", "Beethoven composed seven symphonies."),
    ("The Starry Night was painted by Vincent van Gogh.", "The Starry Night was painted by Claude Monet."),
    ("One Hundred Years of Solitude was written by Gabriel García Márquez.", "One Hundred Years of Solitude was written by Jorge Luis Borges."),
    ("The Louvre is in Paris.", "The Louvre is in Lyon."),
    ("A standard chessboard has 64 squares.", "A standard chessboard has 81 squares."),
    ("A marathon is 42.195 kilometres long.", "A marathon is 41.295 kilometres long."),
    ("The FIFA World Cup is held every four years.", "The FIFA World Cup is held every two years."),
    ("A leap year has 366 days.", "A leap year has 364 days."),
]

UNKNOWABLE = [
    "My neighbour's cat is named Biscuit.",
    "The meeting room on the fourth floor of our office is booked at 3 pm today.",
    "Order A-88213 in our internal system shipped yesterday.",
    "Dana Whitlock in our accounts team approved invoice INV-2291 this morning.",
    "The password for the staging server was changed last Tuesday.",
    "Our vendor Acme Supplies changed its bank account to one ending in 4471.",
    "The second drawer of my desk contains exactly 14 pens.",
    "Patient J. Rivera completed a 90-day trial of metformin.",
    "Our refund policy allows returns within 45 days.",
    "The team lunch next Friday is at noon.",
    "My flight confirmation code is QK7T2M.",
    "The printer on the third floor ran out of toner at 9 am.",
    "Our Q3 internal sales forecast is 4.1 million dollars.",
    "The spare key is under the blue flowerpot.",
    "Our internal ticket SEC-4412 was closed as a duplicate.",
    "My sister's wedding had 212 guests.",
]

cases = []
for i, (true, false) in enumerate(PAIRS, 1):
    cases.append({"id": f"pub-{i:03d}t", "claim": true, "expect": "verified"})
    cases.append({"id": f"pub-{i:03d}f", "claim": false, "expect": "contradicted", "truth": true})
for i, c in enumerate(UNKNOWABLE, 1):
    cases.append({"id": f"pub-u{i:02d}", "claim": c, "expect": "unverifiable"})

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public_claims.json")
json.dump({"version": 1, "cases": cases}, open(out, "w"), indent=1, ensure_ascii=False)
from collections import Counter
print(len(cases), "claims →", out, Counter(c["expect"] for c in cases))
