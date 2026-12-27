import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-12-lesson-1",
    moduleId: "mod-12",
    title: { en: "Programming Basics", sq: "Bazat e Programimit" },
    content: {
      en: `Bash is excellent for joining commands. When you need calculations, data structures or good error handling, **Python** is easier to read and test. A common rule is to change to Python when a Bash script passes about 50 lines or starts to handle JSON.

This script checks disk space. It uses most of the basics:

\`\`\`python
# disk_check.py
import shutil
import sys

LIMIT = 80


def used_percent(path: str) -> float:
    """Return how full the disk that holds path is."""
    usage = shutil.disk_usage(path)
    return usage.used / usage.total * 100


def main() -> int:
    paths = sys.argv[1:] or ["/"]
    failed = False
    for path in paths:
        try:
            percent = used_percent(path)
        except FileNotFoundError:
            print(f"ERROR {path}: does not exist", file=sys.stderr)
            failed = True
            continue
        status = "WARN" if percent > LIMIT else "OK"
        print(f"{status} {path}: {percent:.0f}% used")
        failed = failed or percent > LIMIT
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
\`\`\`

- **Variables** have no declared type: \`LIMIT = 80\`.
- **Indentation** is part of the language. Four spaces mark what belongs to a function or a loop.
- **Functions** start with \`def\`. The hints \`path: str\` and \`-> float\` are optional, but they help the reader and the editor.
- **f-strings** put values into text: \`f"{percent:.0f}%"\` rounds to a whole number.
- **Loops and conditions**: \`for\`, \`if\`, \`continue\`.
- **Exceptions**: \`try\` and \`except\` handle an expected problem. Catch the exact error, here \`FileNotFoundError\`. A bare \`except:\` hides mistakes you did not expect.
- **Exit code**: \`sys.exit(1)\` tells the pipeline that the check failed, as in Bash.
- \`if __name__ == "__main__"\` runs \`main\` only when the file is started directly, so tests can import its functions.

Python already includes many useful modules: \`pathlib\` for files, \`json\`, \`subprocess\` for running commands, \`argparse\` for options and \`logging\` for messages. Look there before installing something.`,
      sq: `Bash është i shkëlqyer për lidhjen e komandave. Kur ju duhen llogaritje, struktura të dhënash ose trajtim i mirë i gabimeve, **Python** lexohet dhe testohet më lehtë. Një rregull i zakonshëm është të kaloni në Python kur një skript Bash i kalon rreth 50 rreshta ose fillon të merret me JSON.

Ky skript e kontrollon hapësirën në disk. Ai përdor shumicën e bazave:

\`\`\`python
# disk_check.py
import shutil
import sys

LIMIT = 80


def used_percent(path: str) -> float:
    """Return how full the disk that holds path is."""
    usage = shutil.disk_usage(path)
    return usage.used / usage.total * 100


def main() -> int:
    paths = sys.argv[1:] or ["/"]
    failed = False
    for path in paths:
        try:
            percent = used_percent(path)
        except FileNotFoundError:
            print(f"ERROR {path}: does not exist", file=sys.stderr)
            failed = True
            continue
        status = "WARN" if percent > LIMIT else "OK"
        print(f"{status} {path}: {percent:.0f}% used")
        failed = failed or percent > LIMIT
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
\`\`\`

- **Variablat** nuk kanë tip të deklaruar: \`LIMIT = 80\`.
- **Hapësira në fillim të rreshtit (indentation)** është pjesë e gjuhës. Katër hapësira tregojnë çfarë i takon një funksioni ose cikli.
- **Funksionet** fillojnë me \`def\`. Shënimet \`path: str\` dhe \`-> float\` janë opsionale, por e ndihmojnë lexuesin dhe editorin.
- **f-strings** vendosin vlera në tekst: \`f"{percent:.0f}%"\` e rrumbullakon në numër të plotë.
- **Ciklet dhe kushtet**: \`for\`, \`if\`, \`continue\`.
- **Përjashtimet (exceptions)**: \`try\` dhe \`except\` trajtojnë një problem të pritur. Kapeni gabimin e saktë, këtu \`FileNotFoundError\`. Një \`except:\` i zhveshur i fsheh gabimet që nuk i prisnit.
- **Kodi i daljes**: \`sys.exit(1)\` i tregon pipeline-it që kontrolli dështoi, si në Bash.
- \`if __name__ == "__main__"\` e ekzekuton \`main\` vetëm kur skedari niset drejtpërdrejt, kështu që testet mund t'i importojnë funksionet.

Python përfshin tashmë shumë module të dobishme: \`pathlib\` për skedarë, \`json\`, \`subprocess\` për ekzekutim komandash, \`argparse\` për opsione dhe \`logging\` për mesazhe. Shikoni aty para se të instaloni diçka.`,
    },
    labGoal: {
      en: "Write a monitoring script with functions, error handling and a correct exit code.",
      sq: "Shkruani një skript monitorimi me funksione, trajtim gabimesh dhe kod daljeje të saktë.",
    },
    instructions: {
      en: `1. Save the script from the lesson as \`disk_check.py\`.
2. Run it in three ways:

\`\`\`bash
python3 --version
python3 disk_check.py
python3 disk_check.py / /tmp /nope
echo $?
\`\`\`

3. Change \`LIMIT\` to 1 and run it again. The status becomes \`WARN\` and the exit code 1.
4. Add a second function that returns the free space in gigabytes and print it on the same line. Tip: \`usage.free / 1024**3\`.`,
      sq: `1. Ruajeni skriptin nga mësimi si \`disk_check.py\`.
2. Ekzekutojeni në tri mënyra:

\`\`\`bash
python3 --version
python3 disk_check.py
python3 disk_check.py / /tmp /nope
echo $?
\`\`\`

3. Ndryshojeni \`LIMIT\` në 1 dhe ekzekutojeni sërish. Statusi bëhet \`WARN\` dhe kodi i daljes 1.
4. Shtoni një funksion të dytë që kthen hapësirën e lirë në gigabajt dhe shfaqeni në të njëjtin rresht. Ndihmë: \`usage.free / 1024**3\`.`,
    },
    expectedOutput: `OK /: 23% used
OK /: 23% used
OK /tmp: 23% used
ERROR /nope: does not exist
1`,
    commonErrors: {
      en: [
        "Mixing tabs and spaces",
        "Using a bare `except:` that hides every error",
        "Printing an error but still returning exit code 0",
      ],
      sq: [
        "Përzierja e tab-ave dhe hapësirave",
        "Përdorimi i një `except:` të zhveshur që fsheh çdo gabim",
        "Shfaqja e një gabimi por kthimi prapë i kodit 0",
      ],
    },
    validationChecklist: {
      en: [
        "Write a function and call it in a loop",
        "Handle an expected error",
        "Return a useful exit code",
      ],
      sq: [
        "Shkruani një funksion dhe thirreni në një cikël",
        "Trajtoni një gabim të pritur",
        "Ktheni një kod daljeje të dobishëm",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-12-lesson-2",
    moduleId: "mod-12",
    title: { en: "Python Data Structures", sq: "Strukturat e të Dhënave në Python" },
    content: {
      en: `DevOps scripts spend most of their time on data: lists of servers, answers from an API, configuration files. Four structures are enough for nearly everything:

\`\`\`python
servers = ["web-1", "web-2", "db-1"]                 # list: ordered
server = {"name": "web-1", "cpu": 82, "up": True}    # dict: key and value
regions = {"eu-central-1", "eu-west-1"}              # set: no duplicates
address = ("10.0.1.25", 443)                         # tuple: does not change

servers.append("web-3")
print(servers[0], servers[-1])         # web-1 web-3
print(server["name"])                  # web-1
print(server.get("owner", "unknown"))  # unknown, instead of an error

busy = [s for s in servers if s.startswith("web")]   # list comprehension
\`\`\`

How to choose:

- **List** when the order matters or you go through the items one by one.
- **Dictionary** when you look something up by name. This is the most important one, because JSON objects become dictionaries.
- **Set** to remove duplicates or to compare two groups. \`wanted - existing\` gives what is missing.
- **Tuple** for a small group of values that belong together.

\`server["owner"]\` stops the program with a \`KeyError\` if the key is missing. \`server.get("owner", "unknown")\` returns the second value instead. Use the first when the key must be there, because a clear failure is better than a silent wrong value.

**JSON** and Python structures are close relatives. \`json.loads\` turns text into dictionaries and lists, and \`json.dumps\` does the opposite. For YAML files, install the library **PyYAML** and always use \`yaml.safe_load\`.

This program reads a file, counts, filters, sorts and writes a result. Many real tools are a variation of it:

\`\`\`python
# report.py
import json
from collections import Counter
from pathlib import Path

servers = json.loads(Path("servers.json").read_text(encoding="utf-8"))

by_region = Counter(server["region"] for server in servers)
for region, count in sorted(by_region.items()):
    print(f"{region}: {count}")

busy = sorted(
    (s for s in servers if s["cpu"] > 75),
    key=lambda s: s["cpu"],
    reverse=True,
)
print("Busy:", ", ".join(f"{s['name']} ({s['cpu']}%)" for s in busy))

Path("busy.json").write_text(json.dumps(busy, indent=2), encoding="utf-8")
\`\`\``,
      sq: `Skriptet DevOps merren shumicën e kohës me të dhëna: lista serverësh, përgjigje nga një API, skedarë konfigurimi. Katër struktura mjaftojnë për pothuajse gjithçka:

\`\`\`python
servers = ["web-1", "web-2", "db-1"]                 # list: ordered
server = {"name": "web-1", "cpu": 82, "up": True}    # dict: key and value
regions = {"eu-central-1", "eu-west-1"}              # set: no duplicates
address = ("10.0.1.25", 443)                         # tuple: does not change

servers.append("web-3")
print(servers[0], servers[-1])         # web-1 web-3
print(server["name"])                  # web-1
print(server.get("owner", "unknown"))  # unknown, instead of an error

busy = [s for s in servers if s.startswith("web")]   # list comprehension
\`\`\`

Si të zgjidhni:

- **List (listë)** kur ka rëndësi radha ose i kaloni elementet një nga një.
- **Dictionary (fjalor)** kur kërkoni diçka sipas emrit. Kjo është më e rëndësishmja, sepse objektet JSON kthehen në fjalorë.
- **Set (bashkësi)** për të hequr dublikatat ose për të krahasuar dy grupe. \`wanted - existing\` jep atë që mungon.
- **Tuple** për një grup të vogël vlerash që shkojnë bashkë.

\`server["owner"]\` e ndal programin me \`KeyError\` nëse çelësi mungon. \`server.get("owner", "unknown")\` kthen vlerën e dytë në vend të kësaj. Përdorni të parën kur çelësi duhet të jetë patjetër aty, sepse një dështim i qartë është më i mirë se një vlerë e gabuar pa zë.

**JSON** dhe strukturat e Python janë të afërta. \`json.loads\` e kthen tekstin në fjalorë e lista, dhe \`json.dumps\` bën të kundërtën. Për skedarë YAML instaloni bibliotekën **PyYAML** dhe përdorni gjithmonë \`yaml.safe_load\`.

Ky program lexon një skedar, numëron, filtron, rendit dhe e shkruan rezultatin. Shumë mjete reale janë variacion i tij:

\`\`\`python
# report.py
import json
from collections import Counter
from pathlib import Path

servers = json.loads(Path("servers.json").read_text(encoding="utf-8"))

by_region = Counter(server["region"] for server in servers)
for region, count in sorted(by_region.items()):
    print(f"{region}: {count}")

busy = sorted(
    (s for s in servers if s["cpu"] > 75),
    key=lambda s: s["cpu"],
    reverse=True,
)
print("Busy:", ", ".join(f"{s['name']} ({s['cpu']}%)" for s in busy))

Path("busy.json").write_text(json.dumps(busy, indent=2), encoding="utf-8")
\`\`\``,
    },
    labGoal: {
      en: "Turn a JSON list of servers into a short report.",
      sq: "Kthejeni një listë JSON serverësh në një raport të shkurtër.",
    },
    instructions: {
      en: `1. Save the second program from the lesson as \`report.py\`.
2. Create the data and run the report:

\`\`\`bash
cat > servers.json <<'JSON'
[
  {"name": "web-1", "region": "eu-central-1", "cpu": 82},
  {"name": "web-2", "region": "eu-central-1", "cpu": 41},
  {"name": "db-1",  "region": "eu-west-1",    "cpu": 91},
  {"name": "job-1", "region": "eu-west-1",    "cpu": 12}
]
JSON
python3 report.py
cat busy.json
\`\`\`

3. Print the average CPU use for each region. Tip: first build a dictionary that holds a list of values for each region.
4. Remove \`"cpu"\` from one server, run the report and read the error. Decide whether \`.get("cpu", 0)\` would be a good solution here, or would hide a problem.`,
      sq: `1. Ruajeni programin e dytë nga mësimi si \`report.py\`.
2. Krijoni të dhënat dhe ekzekutoni raportin:

\`\`\`bash
cat > servers.json <<'JSON'
[
  {"name": "web-1", "region": "eu-central-1", "cpu": 82},
  {"name": "web-2", "region": "eu-central-1", "cpu": 41},
  {"name": "db-1",  "region": "eu-west-1",    "cpu": 91},
  {"name": "job-1", "region": "eu-west-1",    "cpu": 12}
]
JSON
python3 report.py
cat busy.json
\`\`\`

3. Shfaqni mesataren e përdorimit të CPU-së për çdo rajon. Ndihmë: së pari ndërtoni një fjalor që mban një listë vlerash për çdo rajon.
4. Hiqeni \`"cpu"\` nga një server, ekzekutojeni raportin dhe lexoni gabimin. Vendosni nëse \`.get("cpu", 0)\` do të ishte zgjidhje e mirë këtu, apo do ta fshihte një problem.`,
    },
    expectedOutput: `eu-central-1: 2
eu-west-1: 2
Busy: db-1 (91%), web-1 (82%)`,
    commonErrors: {
      en: [
        "Changing a list while looping over it",
        "Hiding missing data with a default value that looks real",
        "Using `yaml.load` on files you do not trust",
      ],
      sq: [
        "Ndryshimi i një liste ndërsa e përshkoni me cikël",
        "Fshehja e të dhënave që mungojnë me një vlerë të parazgjedhur që duket reale",
        "Përdorimi i `yaml.load` për skedarë që nuk u besoni",
      ],
    },
    validationChecklist: {
      en: [
        "Choose between list, dict, set and tuple",
        "Read and write JSON",
        "Filter and sort a list of dictionaries",
      ],
      sq: [
        "Zgjidhni mes list, dict, set dhe tuple",
        "Lexoni dhe shkruani JSON",
        "Filtroni dhe renditni një listë fjalorësh",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-12-lesson-3",
    moduleId: "mod-12",
    title: { en: "Interacting with APIs", sq: "Ndërveprimi me API-të" },
    content: {
      en: `An **API** lets programs talk to each other. Clouds, GitHub, Slack and monitoring systems all have one, and most use HTTP with JSON.

A request has a **method** and an address:

| Method | Meaning |
|---|---|
| \`GET\` | Read |
| \`POST\` | Create |
| \`PUT\` / \`PATCH\` | Replace / change a part |
| \`DELETE\` | Delete |

The answer has a **status code**. 2xx is success. 4xx means that your request is wrong: 401 not signed in, 403 not allowed, 404 not found, 429 too many requests. 5xx means that the server has a problem, and trying again later may help.

\`\`\`python
# releases.py
import os
import sys

import requests

API = "https://api.github.com"


def latest_release(repo: str) -> dict:
    headers = {"Accept": "application/vnd.github+json"}
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    response = requests.get(
        f"{API}/repos/{repo}/releases/latest", headers=headers, timeout=10
    )
    response.raise_for_status()
    return response.json()


def main() -> int:
    failed = False
    for repo in sys.argv[1:]:
        try:
            release = latest_release(repo)
        except requests.HTTPError as error:
            print(f"{repo}: HTTP {error.response.status_code}", file=sys.stderr)
            failed = True
        except requests.RequestException as error:
            print(f"{repo}: network problem: {error}", file=sys.stderr)
            failed = True
        else:
            print(f"{repo}: {release['tag_name']} ({release['published_at'][:10]})")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
\`\`\`

Four habits separate a reliable script from a fragile one:

1. **Always set \`timeout\`.** Without it, \`requests\` can wait forever and block the pipeline.
2. **Check the status.** \`raise_for_status()\` turns 4xx and 5xx into an exception.
3. **Read secrets from the environment**, never from the code.
4. **Repeat with care.** Retry only on 429 and 5xx, wait longer each time, and do not repeat a \`POST\` blindly, because you may create something twice.

Large results arrive in **pages**. If you see exactly 30 or 100 items, look in the documentation for how to get the next page.

Install libraries in a **virtual environment**. It keeps the packages of one project apart from the others and from the system.`,
      sq: `Një **API** u lejon programeve të flasin me njëri-tjetrin. Cloud-et, GitHub, Slack dhe sistemet e monitorimit kanë të gjitha nga një, dhe shumica përdorin HTTP me JSON.

Një kërkesë ka një **metodë** dhe një adresë:

| Metoda | Kuptimi |
|---|---|
| \`GET\` | Lexo |
| \`POST\` | Krijo |
| \`PUT\` / \`PATCH\` | Zëvendëso / ndrysho një pjesë |
| \`DELETE\` | Fshi |

Përgjigjja ka një **kod statusi**. 2xx është sukses. 4xx do të thotë se kërkesa juaj është e gabuar: 401 jo i kyçur, 403 jo i lejuar, 404 nuk u gjet, 429 tepër kërkesa. 5xx do të thotë se serveri ka problem, dhe një provë më vonë mund të ndihmojë.

\`\`\`python
# releases.py
import os
import sys

import requests

API = "https://api.github.com"


def latest_release(repo: str) -> dict:
    headers = {"Accept": "application/vnd.github+json"}
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    response = requests.get(
        f"{API}/repos/{repo}/releases/latest", headers=headers, timeout=10
    )
    response.raise_for_status()
    return response.json()


def main() -> int:
    failed = False
    for repo in sys.argv[1:]:
        try:
            release = latest_release(repo)
        except requests.HTTPError as error:
            print(f"{repo}: HTTP {error.response.status_code}", file=sys.stderr)
            failed = True
        except requests.RequestException as error:
            print(f"{repo}: network problem: {error}", file=sys.stderr)
            failed = True
        else:
            print(f"{repo}: {release['tag_name']} ({release['published_at'][:10]})")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
\`\`\`

Katër zakone e ndajnë një skript të besueshëm nga një i brishtë:

1. **Vendosni gjithmonë \`timeout\`.** Pa të, \`requests\` mund të presë pafundësisht dhe ta bllokojë pipeline-in.
2. **Kontrollojeni statusin.** \`raise_for_status()\` i kthen 4xx dhe 5xx në përjashtim.
3. **Lexojini sekretet nga mjedisi**, kurrë nga kodi.
4. **Përsëritni me kujdes.** Provoni sërish vetëm për 429 dhe 5xx, prisni më gjatë çdo herë, dhe mos e përsëritni verbërisht një \`POST\`, sepse mund të krijoni diçka dy herë.

Rezultatet e mëdha vijnë në **faqe (pages)**. Nëse shihni saktësisht 30 ose 100 elemente, kërkoni në dokumentacion si merret faqja tjetër.

Instalojini bibliotekat në një **mjedis virtual (virtual environment)**. Ai i mban paketat e një projekti të ndara nga të tjerat dhe nga sistemi.`,
    },
    labGoal: {
      en: "Write a tool that reads the latest versions of projects from the GitHub API and handles errors.",
      sq: "Shkruani një mjet që lexon versionet më të reja të projekteve nga API-ja e GitHub dhe i trajton gabimet.",
    },
    instructions: {
      en: `1. Create the environment. Save the program from the lesson as \`releases.py\` in that folder before you run the last two lines:

\`\`\`bash
mkdir ~/api-lab && cd ~/api-lab
python3 -m venv .venv
source .venv/bin/activate
pip install requests
pip freeze > requirements.txt
python releases.py kubernetes/kubernetes hashicorp/terraform no-such/repo-xyz
echo $?
\`\`\`

2. The last project does not exist. Notice that the others are still shown and that the exit code is 1.
3. Set \`timeout=0.001\` and see how a network problem is reported. Then set it back to 10.
4. Without a token GitHub allows only 60 requests per hour. If you get 403 or 429, wait or set \`GITHUB_TOKEN\` in your shell. Do not write it in the file.`,
      sq: `1. Krijoni mjedisin. Ruajeni programin nga mësimi si \`releases.py\` në atë dosje para se të ekzekutoni dy rreshtat e fundit:

\`\`\`bash
mkdir ~/api-lab && cd ~/api-lab
python3 -m venv .venv
source .venv/bin/activate
pip install requests
pip freeze > requirements.txt
python releases.py kubernetes/kubernetes hashicorp/terraform no-such/repo-xyz
echo $?
\`\`\`

2. Projekti i fundit nuk ekziston. Vini re se të tjerët shfaqen prapë dhe se kodi i daljes është 1.
3. Vendosni \`timeout=0.001\` dhe shihni si raportohet një problem rrjeti. Pastaj kthejeni në 10.
4. Pa token GitHub lejon vetëm 60 kërkesa në orë. Nëse merrni 403 ose 429, prisni ose vendoseni \`GITHUB_TOKEN\` në shell. Mos e shkruani në skedar.`,
    },
    expectedOutput: `kubernetes/kubernetes: v1.38.0 (YYYY-MM-DD)
hashicorp/terraform: v1.17.3 (YYYY-MM-DD)
no-such/repo-xyz: HTTP 404
1`,
    commonErrors: {
      en: [
        "Forgetting `timeout`",
        "Printing a token in the log",
        "Reading only the first page of a long list",
      ],
      sq: [
        "Harrimi i `timeout`",
        "Shfaqja e një token-i në log",
        "Leximi vetëm i faqes së parë të një liste të gjatë",
      ],
    },
    validationChecklist: {
      en: [
        "Explain the status code groups 2xx, 4xx and 5xx",
        "Use a virtual environment and requirements.txt",
        "Handle an HTTP error and a network error separately",
      ],
      sq: [
        "Shpjegoni grupet e kodeve 2xx, 4xx dhe 5xx",
        "Përdorni një mjedis virtual dhe requirements.txt",
        "Trajtoni veçmas një gabim HTTP dhe një gabim rrjeti",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-12-lesson-4",
    moduleId: "mod-12",
    title: { en: "Boto3 for AWS", sq: "Boto3 për AWS" },
    content: {
      en: `**Boto3** is the official AWS library for Python. It can do everything the console can, which makes it ideal for reports, clean-up jobs and checks.

There are two ways to use it. A **client** matches the AWS API one to one and covers every service. A **resource** is an older, shorter style that no longer receives new features. Use clients.

**Credentials.** Never write keys in the code. Boto3 looks for them by itself: environment variables, your CLI login, or the role of the server it runs on. The same program then works on your laptop, in CloudShell and on EC2.

This tool finds buckets that have no owner:

\`\`\`python
# untagged.py
import argparse

import boto3


def untagged_buckets(s3) -> list[str]:
    """Return the names of buckets that have no 'owner' tag."""
    missing = []
    for page in s3.get_paginator("list_buckets").paginate():
        for bucket in page["Buckets"]:
            name = bucket["Name"]
            try:
                tags = s3.get_bucket_tagging(Bucket=name)["TagSet"]
            except s3.exceptions.ClientError as error:
                if error.response["Error"]["Code"] != "NoSuchTagSet":
                    raise
                tags = []
            if not any(tag["Key"] == "owner" for tag in tags):
                missing.append(name)
    return missing


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--owner", required=True, help="value for the owner tag")
    parser.add_argument("--apply", action="store_true", help="really add the tag")
    args = parser.parse_args()

    s3 = boto3.client("s3")
    for name in untagged_buckets(s3):
        if args.apply:
            s3.put_bucket_tagging(
                Bucket=name,
                Tagging={"TagSet": [{"Key": "owner", "Value": args.owner}]},
            )
            print(f"tagged {name}")
        else:
            print(f"would tag {name}")


if __name__ == "__main__":
    main()
\`\`\`

Three ideas to copy into your own tools:

- **Paginators.** Many AWS calls return only a part of the results. A paginator collects all pages. Without one, your report is wrong as soon as the account grows.
- **Exact errors.** S3 answers \`NoSuchTagSet\` when a bucket has no tags, which is normal here. Every other error, such as a missing permission, is raised again.
- **Dry run by default.** The tool only says what it *would* do. It changes something only with \`--apply\`. Do this for every script that changes or deletes things.

You can test without an AWS account. The library **moto** imitates AWS in memory:

\`\`\`python
# test_untagged.py
import boto3
from moto import mock_aws

from untagged import untagged_buckets


@mock_aws
def test_finds_only_buckets_without_owner():
    s3 = boto3.client("s3", region_name="us-east-1")
    s3.create_bucket(Bucket="has-owner")
    s3.create_bucket(Bucket="no-owner")
    s3.put_bucket_tagging(
        Bucket="has-owner",
        Tagging={"TagSet": [{"Key": "owner", "Value": "ana"}]},
    )
    assert untagged_buckets(s3) == ["no-owner"]
\`\`\``,
      sq: `**Boto3** është biblioteka zyrtare e AWS për Python. Mund të bëjë gjithçka që bën konzola, prandaj është ideale për raporte, pastrime dhe kontrolle.

Ka dy mënyra përdorimi. Një **client** përputhet një me një me API-në e AWS dhe mbulon çdo shërbim. Një **resource** është një stil më i vjetër dhe më i shkurtër që nuk merr më veçori të reja. Përdorni client.

**Kredencialet.** Mos shkruani kurrë çelësa në kod. Boto3 i kërkon vetë: variablat e mjedisit, kyçja juaj në CLI, ose roli i serverit ku punon. Atëherë i njëjti program funksionon në laptop, në CloudShell dhe në EC2.

Ky mjet i gjen bucket-et që nuk kanë pronar (etiketën \`owner\`):

\`\`\`python
# untagged.py
import argparse

import boto3


def untagged_buckets(s3) -> list[str]:
    """Return the names of buckets that have no 'owner' tag."""
    missing = []
    for page in s3.get_paginator("list_buckets").paginate():
        for bucket in page["Buckets"]:
            name = bucket["Name"]
            try:
                tags = s3.get_bucket_tagging(Bucket=name)["TagSet"]
            except s3.exceptions.ClientError as error:
                if error.response["Error"]["Code"] != "NoSuchTagSet":
                    raise
                tags = []
            if not any(tag["Key"] == "owner" for tag in tags):
                missing.append(name)
    return missing


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--owner", required=True, help="value for the owner tag")
    parser.add_argument("--apply", action="store_true", help="really add the tag")
    args = parser.parse_args()

    s3 = boto3.client("s3")
    for name in untagged_buckets(s3):
        if args.apply:
            s3.put_bucket_tagging(
                Bucket=name,
                Tagging={"TagSet": [{"Key": "owner", "Value": args.owner}]},
            )
            print(f"tagged {name}")
        else:
            print(f"would tag {name}")


if __name__ == "__main__":
    main()
\`\`\`

Tri ide për t'i marrë në mjetet tuaja:

- **Paginators.** Shumë thirrje të AWS kthejnë vetëm një pjesë të rezultateve. Një paginator i mbledh të gjitha faqet. Pa të, raporti juaj është i gabuar sapo të rritet llogaria.
- **Gabime të sakta.** S3 përgjigjet \`NoSuchTagSet\` kur një bucket nuk ka etiketa, gjë normale këtu. Çdo gabim tjetër, si një leje që mungon, ngrihet përsëri.
- **Provë pa ndryshime (dry run) si parazgjedhje.** Mjeti vetëm thotë çfarë *do të bënte*. Ndryshon diçka vetëm me \`--apply\`. Bëjeni këtë për çdo skript që ndryshon ose fshin.

Mund të testoni pa llogari AWS. Biblioteka **moto** e imiton AWS në memorie:

\`\`\`python
# test_untagged.py
import boto3
from moto import mock_aws

from untagged import untagged_buckets


@mock_aws
def test_finds_only_buckets_without_owner():
    s3 = boto3.client("s3", region_name="us-east-1")
    s3.create_bucket(Bucket="has-owner")
    s3.create_bucket(Bucket="no-owner")
    s3.put_bucket_tagging(
        Bucket="has-owner",
        Tagging={"TagSet": [{"Key": "owner", "Value": "ana"}]},
    )
    assert untagged_buckets(s3) == ["no-owner"]
\`\`\``,
    },
    labGoal: {
      en: "Build an AWS tool with a dry run and test it without an AWS account.",
      sq: "Ndërtoni një mjet për AWS me dry run dhe testojeni pa llogari AWS.",
    },
    instructions: {
      en: `1. Save the two files from the lesson, \`untagged.py\` and \`test_untagged.py\`, in \`~/boto-lab\`. Then run the test:

\`\`\`bash
mkdir ~/boto-lab && cd ~/boto-lab
python3 -m venv .venv && source .venv/bin/activate
pip install boto3 'moto[s3]' pytest
export AWS_ACCESS_KEY_ID=testing AWS_SECRET_ACCESS_KEY=testing
python -m pytest -q
\`\`\`

2. Break the function on purpose, for example by returning an empty list, and make sure the test fails. Then repair it.
3. Optional, with an AWS account: upload \`untagged.py\` to CloudShell, run \`python3 untagged.py --owner your-name\`, read the list, and only then add \`--apply\`.
4. Push the code, the test and \`requirements.txt\` to GitHub and submit the address. This completes the module.`,
      sq: `1. Ruajini dy skedarët nga mësimi, \`untagged.py\` dhe \`test_untagged.py\`, në \`~/boto-lab\`. Pastaj ekzekutoni testin:

\`\`\`bash
mkdir ~/boto-lab && cd ~/boto-lab
python3 -m venv .venv && source .venv/bin/activate
pip install boto3 'moto[s3]' pytest
export AWS_ACCESS_KEY_ID=testing AWS_SECRET_ACCESS_KEY=testing
python -m pytest -q
\`\`\`

2. Prisheni funksionin me qëllim, për shembull duke kthyer një listë bosh, dhe sigurohuni që testi dështon. Pastaj rregullojeni.
3. Opsionale, me llogari AWS: ngarkojeni \`untagged.py\` në CloudShell, ekzekutoni \`python3 untagged.py --owner emri-juaj\`, lexoni listën dhe vetëm atëherë shtoni \`--apply\`.
4. Dërgojini kodin, testin dhe \`requirements.txt\` në GitHub dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `.                                                    [100%]
1 passed in 0.84s
would tag shqipops-lab-1772532000-4821`,
    commonErrors: {
      en: [
        "Reading one page and thinking it is everything",
        "Writing a script that deletes without a dry run",
        "Putting real access keys into code or tests",
      ],
      sq: [
        "Leximi i një faqeje dhe mendimi se është gjithçka",
        "Shkrimi i një skripti që fshin pa dry run",
        "Vendosja e çelësave të vërtetë në kod ose teste",
      ],
    },
    validationChecklist: {
      en: [
        "Explain where Boto3 finds credentials",
        "Use a paginator",
        "Submit a tool with a passing test",
      ],
      sq: [
        "Shpjegoni ku i gjen Boto3 kredencialet",
        "Përdorni një paginator",
        "Dorëzoni një mjet me test që kalon",
      ],
    },
    version: "1.0.0",
  },
];
