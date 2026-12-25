import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-7-lesson-1",
    moduleId: "mod-7",
    title: { en: "Continuous Integration Concepts", sq: "Konceptet e Integrimit të Vazhdueshëm" },
    content: {
      en: `**Continuous integration (CI)** means that everyone merges small changes into \`main\` often, at least once a day, and that every change is built and tested automatically.

Without CI, people work apart for weeks and then spend days joining the pieces. With CI, a problem shows up minutes after it was made, while the author still remembers the change.

A typical CI pipeline goes from fast checks to slow ones:

1. **Install** the exact dependencies.
2. **Lint and type check**: catches mistakes without running the code.
3. **Unit tests**: many, small, fast.
4. **Build** the artifact or the image.
5. **Integration tests**: several parts together, for example with a real database.
6. **Security scans**: known problems in dependencies and secrets in the code.

This order is called **fail fast**. If a check that takes ten seconds fails, nobody waits for the one that takes ten minutes.

Good habits:

- Keep the pipeline under about ten minutes. People ignore slow pipelines.
- When \`main\` is red, fixing it comes before new work.
- Remove or repair **flaky** tests, the ones that sometimes fail for no reason. They teach the team to ignore failures.
- Everything the pipeline does should also run on a laptop with one command.

CI does not prove that software has no bugs. It proves that the checks you wrote still pass, so its value depends on those checks.`,
      sq: `**Integrimi i vazhdueshëm (CI)** do të thotë që të gjithë bashkojnë ndryshime të vogla në \`main\` shpesh, të paktën një herë në ditë, dhe që çdo ndryshim ndërtohet dhe testohet automatikisht.

Pa CI, njerëzit punojnë të ndarë me javë dhe pastaj harxhojnë ditë për t'i bashkuar pjesët. Me CI, problemi shfaqet minuta pasi u krijua, ndërsa autori e mban ende mend ndryshimin.

Një pipeline (tubacion) tipik CI shkon nga kontrollet e shpejta te të ngadaltat:

1. **Instalimi** i varësive të sakta.
2. **Lint dhe kontrolli i tipeve**: i kap gabimet pa e ekzekutuar kodin.
3. **Testet njësi (unit tests)**: shumë, të vogla, të shpejta.
4. **Ndërtimi** i artefaktit ose imazhit.
5. **Testet e integrimit**: disa pjesë së bashku, për shembull me një bazë të vërtetë të dhënash.
6. **Skanimet e sigurisë**: probleme të njohura në varësi dhe sekrete në kod.

Kjo radhë quhet **dështo shpejt (fail fast)**. Nëse dështon një kontroll dhjetësekondësh, askush nuk pret atë dhjetëminutësh.

Zakone të mira:

- Mbajeni pipeline-in nën rreth dhjetë minuta. Njerëzit i injorojnë pipeline-t e ngadaltë.
- Kur \`main\` është i kuq, rregullimi i tij vjen para punës së re.
- Hiqni ose riparoni testet **e paqëndrueshme (flaky)**, ato që dështojnë herë pas here pa arsye. Ato e mësojnë ekipin t'i injorojë dështimet.
- Gjithçka që bën pipeline-i duhet të ekzekutohet edhe në laptop me një komandë.

CI nuk provon që softueri nuk ka gabime. Ai provon që kontrollet që i shkruat ende kalojnë, prandaj vlera e tij varet nga ato kontrolle.`,
    },
    labGoal: {
      en: "Write a local CI script that stops at the first problem.",
      sq: "Shkruani një skript lokal CI që ndalet te problemi i parë.",
    },
    instructions: {
      en: `1. In the \`hello-npm\` project from module 4, save this as \`ci.sh\`:

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

echo "1/3 Install"
npm ci
echo "2/3 Check syntax"
node --check index.js
echo "3/3 Test"
npm test
echo "All checks passed"
\`\`\`

2. Run \`chmod +x ci.sh && ./ci.sh\`.
3. Break the test (change \`5\` to \`6\` in \`sum.test.js\`), run the script again and check \`echo $?\`. The line "All checks passed" must not appear.
4. Repair the test, then commit the script.`,
      sq: `1. Në projektin \`hello-npm\` nga moduli 4, ruajeni këtë si \`ci.sh\`:

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

echo "1/3 Install"
npm ci
echo "2/3 Check syntax"
node --check index.js
echo "3/3 Test"
npm test
echo "All checks passed"
\`\`\`

2. Ekzekutoni \`chmod +x ci.sh && ./ci.sh\`.
3. Prisheni testin (ndryshoni \`5\` në \`6\` te \`sum.test.js\`), ekzekutojeni sërish skriptin dhe kontrolloni \`echo $?\`. Rreshti "All checks passed" nuk duhet të shfaqet.
4. Rregullojeni testin, pastaj ruajeni skriptin me commit.`,
    },
    expectedOutput: `1/3 Install
2/3 Check syntax
3/3 Test
✔ adds numbers
All checks passed`,
    commonErrors: {
      en: [
        "Putting the slowest tests first",
        "Running a failed pipeline again and again instead of finding the cause",
      ],
      sq: [
        "Vendosja e testeve më të ngadalta në fillim",
        "Riekzekutimi i pafund i një pipeline-i të dështuar në vend që të gjendet shkaku",
      ],
    },
    validationChecklist: {
      en: [
        "Explain CI and what problem it solves",
        "Order the stages from fast to slow",
        "Have a script that fails with a non-zero code",
      ],
      sq: [
        "Shpjegoni CI dhe çfarë problemi zgjidh",
        "Renditni fazat nga të shpejtat te të ngadaltat",
        "Keni një skript që dështon me kod të ndryshëm nga zero",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-7-lesson-2",
    moduleId: "mod-7",
    title: { en: "Jenkins & GitHub Actions", sq: "Jenkins & GitHub Actions" },
    content: {
      en: `Both tools run your pipeline when something happens in Git. They differ in who runs the servers.

**GitHub Actions** is built into GitHub. A **workflow** is a YAML file, started by an **event**. It contains **jobs**, each job runs on a fresh machine called a **runner**, and a job has **steps**. A step runs a command or uses a ready-made **action**:

\`\`\`yaml
# .github/workflows/ci.yml
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
\`\`\`

**Jenkins** is a server you install and look after yourself. The pipeline is a \`Jenkinsfile\` in the repository:

\`\`\`groovy
// Jenkinsfile
pipeline {
  agent { docker { image 'node:24-alpine' } }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Test')    { steps { sh 'npm test' } }
  }
  post {
    failure { echo 'The build failed' }
  }
}
\`\`\`

| | GitHub Actions | Jenkins |
|---|---|---|
| Hosting | By GitHub, or your own runners | By you |
| Setup | One file | Server, plugins, updates |
| Extensions | Marketplace actions | More than a thousand plugins |
| Good fit | Projects on GitHub | Companies with special or closed networks |

Some rules for both:

- Jobs run on separate machines. To pass files between them, use artifacts.
- Keep secrets in the tool's secret store, never in the file. In Actions you read one with \`\${{ secrets.NAME }}\`.
- Give the pipeline the smallest rights it needs. That is what \`permissions: contents: read\` does.
- An action is code from someone else. For actions outside well-known publishers, pin the full commit SHA instead of a tag, because a tag can be moved.`,
      sq: `Të dy mjetet e ekzekutojnë pipeline-in tuaj kur ndodh diçka në Git. Dallojnë nga ajo se kush i mban serverët.

**GitHub Actions** është pjesë e GitHub. Një **workflow** është një skedar YAML që niset nga një **ngjarje (event)**. Ai përmban **punë (jobs)**, çdo punë ekzekutohet në një makinë të re të quajtur **runner**, dhe një punë ka **hapa (steps)**. Një hap ekzekuton një komandë ose përdor një **action** të gatshëm:

\`\`\`yaml
# .github/workflows/ci.yml
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test
\`\`\`

**Jenkins** është një server që e instaloni dhe e mirëmbani vetë. Pipeline-i është një \`Jenkinsfile\` në repozitor:

\`\`\`groovy
// Jenkinsfile
pipeline {
  agent { docker { image 'node:24-alpine' } }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Test')    { steps { sh 'npm test' } }
  }
  post {
    failure { echo 'The build failed' }
  }
}
\`\`\`

| | GitHub Actions | Jenkins |
|---|---|---|
| Ku qëndron | Te GitHub, ose në runner-at tuaj | Te ju |
| Vendosja | Një skedar | Server, shtojca, përditësime |
| Zgjerimet | Actions nga Marketplace | Më shumë se një mijë shtojca |
| I përshtatet | Projekteve në GitHub | Kompanive me rrjete të veçanta ose të mbyllura |

Disa rregulla për të dyja:

- Punët ekzekutohen në makina të ndara. Për të kaluar skedarë mes tyre, përdorni artefakte.
- Mbajini sekretet në hapësirën e sekreteve të mjetit, kurrë në skedar. Në Actions lexohen me \`\${{ secrets.NAME }}\`.
- Jepini pipeline-it të drejtat më të vogla që i duhen. Këtë e bën \`permissions: contents: read\`.
- Një action është kod i dikujt tjetër. Për actions jashtë botuesve të njohur, fiksoni SHA-në e plotë të commit-it në vend të etiketës, sepse etiketa mund të zhvendoset.`,
    },
    labGoal: {
      en: "Run your tests automatically on every pull request.",
      sq: "Ekzekutoni testet automatikisht në çdo pull request.",
    },
    instructions: {
      en: `1. Make sure \`hello-npm\` is on GitHub, then add the GitHub Actions workflow from the lesson:

\`\`\`bash
git switch -c ci/github-actions
mkdir -p .github/workflows
nano .github/workflows/ci.yml     # paste the workflow
git add .github/workflows/ci.yml
git commit -m "Run tests on every pull request"
git push -u origin ci/github-actions
\`\`\`

2. Open a pull request and watch the check at the bottom of the page.
3. Break the test in a new commit and push. Open the failed step and read the log.
4. Repair the test. When the check is green, merge.`,
      sq: `1. Sigurohuni që \`hello-npm\` është në GitHub, pastaj shtoni workflow-n e GitHub Actions nga mësimi:

\`\`\`bash
git switch -c ci/github-actions
mkdir -p .github/workflows
nano .github/workflows/ci.yml     # paste the workflow
git add .github/workflows/ci.yml
git commit -m "Run tests on every pull request"
git push -u origin ci/github-actions
\`\`\`

2. Hapni një pull request dhe ndiqni kontrollin në fund të faqes.
3. Prisheni testin me një commit të ri dhe dërgojeni. Hapni hapin e dështuar dhe lexoni log-un.
4. Rregullojeni testin. Kur kontrolli të jetë i gjelbër, bashkojeni.`,
    },
    expectedOutput: `CI / test (pull_request)   Successful in 14s
All checks have passed`,
    commonErrors: {
      en: [
        "Wrong indentation in YAML: use spaces, never tabs",
        "Saving the file outside `.github/workflows`",
        "Printing a secret in the log",
      ],
      sq: [
        "Hapësira të gabuara në YAML: përdorni hapësira, kurrë tab",
        "Ruajtja e skedarit jashtë `.github/workflows`",
        "Shfaqja e një sekreti në log",
      ],
    },
    validationChecklist: {
      en: [
        "Explain workflow, job, step and runner",
        "Compare Jenkins and GitHub Actions",
        "Have a green check on a pull request",
      ],
      sq: [
        "Shpjegoni workflow, job, step dhe runner",
        "Krahasoni Jenkins dhe GitHub Actions",
        "Keni një kontroll të gjelbër në një pull request",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-7-lesson-3",
    moduleId: "mod-7",
    title: { en: "Building a CI/CD Pipeline", sq: "Ndërtimi i një Tubacioni CI/CD" },
    content: {
      en: `Now we join the pieces into one pipeline: test every change, and build an image only from code that has passed and reached \`main\`.

\`\`\`yaml
# .github/workflows/pipeline.yml
name: Pipeline
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test --if-present
      - run: npm audit --audit-level=high

  image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          push: true
          tags: ghcr.io/\${{ github.repository }}:\${{ github.sha }}
\`\`\`

How it works:

- \`needs: test\` makes the second job wait. If the tests fail, no image is built.
- \`if: github.ref == 'refs/heads/main'\` skips the image for pull requests, so only merged code gets published.
- \`GITHUB_TOKEN\` is created for each run and expires afterwards. You do not store any password.
- Only the job that publishes receives \`packages: write\`.
- The image tag is the commit SHA. From any running container you can find the exact code it was built from. Avoid relying on \`latest\`, because it does not tell you what is running.

**Build once.** This same image goes to test, staging and production. What differs between environments is configuration, passed in as environment variables.

**Quality gates** are the conditions a change must meet: tests pass, no serious vulnerabilities, a reviewer approved. To enforce them, open *Settings → Rules → Rulesets* in the repository, protect \`main\` and require the \`test\` check. Without this rule, a red pipeline is only advice.

When a pipeline fails, read the log from the **first** error down. The later errors are usually consequences.`,
      sq: `Tani i bashkojmë pjesët në një pipeline: testojmë çdo ndryshim dhe ndërtojmë imazh vetëm nga kodi që i ka kaluar testet dhe ka arritur në \`main\`.

\`\`\`yaml
# .github/workflows/pipeline.yml
name: Pipeline
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm test --if-present
      - run: npm audit --audit-level=high

  image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          push: true
          tags: ghcr.io/\${{ github.repository }}:\${{ github.sha }}
\`\`\`

Si funksionon:

- \`needs: test\` e bën punën e dytë të presë. Nëse testet dështojnë, nuk ndërtohet asnjë imazh.
- \`if: github.ref == 'refs/heads/main'\` e kapërcen imazhin për pull request-et, kështu që publikohet vetëm kodi i bashkuar.
- \`GITHUB_TOKEN\` krijohet për çdo ekzekutim dhe skadon më pas. Nuk ruani asnjë fjalëkalim.
- Vetëm puna që publikon merr \`packages: write\`.
- Etiketa e imazhit është SHA e commit-it. Nga çdo kontejner në punë mund të gjeni kodin e saktë nga i cili u ndërtua. Mos u mbështetni te \`latest\`, sepse nuk ju tregon çfarë është në punë.

**Ndërto një herë.** I njëjti imazh shkon në test, staging dhe prodhim. Ajo që ndryshon mes mjediseve është konfigurimi, i dhënë si variabla mjedisi.

**Portat e cilësisë (quality gates)** janë kushtet që duhet t'i plotësojë një ndryshim: testet kalojnë, nuk ka dobësi serioze, një rishikues e miratoi. Për t'i detyruar, hapni *Settings → Rules → Rulesets* në repozitor, mbroni \`main\` dhe kërkoni kontrollin \`test\`. Pa këtë rregull, një pipeline i kuq është vetëm këshillë.

Kur dështon një pipeline, lexojeni log-un nga gabimi i **parë** e poshtë. Gabimet e mëvonshme zakonisht janë pasoja.`,
    },
    labGoal: {
      en: "Build a pipeline that tests a change and publishes a container image from main.",
      sq: "Ndërtoni një pipeline që e teston ndryshimin dhe publikon një imazh kontejneri nga main.",
    },
    instructions: {
      en: `1. Use the \`docker-app\` project from module 6. It needs a \`Dockerfile\` and must be on GitHub. The name of your repository must be in lowercase letters, because image names do not allow capitals.
2. Add the workflow from the lesson on a branch and open a pull request. Only \`test\` should run.
3. Merge it. In the **Actions** tab watch \`image\` run after \`test\`.
4. Open the **Packages** section of your profile and find the image tagged with the commit SHA.
5. Protect \`main\` with a ruleset that requires the \`test\` check.`,
      sq: `1. Përdorni projektin \`docker-app\` nga moduli 6. Duhet të ketë \`Dockerfile\` dhe të jetë në GitHub. Emri i repozitorit duhet të jetë me shkronja të vogla, sepse emrat e imazheve nuk lejojnë të mëdha.
2. Shtoni workflow-n nga mësimi në një degë dhe hapni një pull request. Duhet të ekzekutohet vetëm \`test\`.
3. Bashkojeni. Në skedën **Actions** ndiqni si ekzekutohet \`image\` pas \`test\`.
4. Hapni pjesën **Packages** të profilit tuaj dhe gjeni imazhin me etiketën SHA të commit-it.
5. Mbrojeni \`main\` me një ruleset që e kërkon kontrollin \`test\`.`,
    },
    expectedOutput: `Pipeline #2  main
  test    ✓ 16s
  image   ✓ 48s
ghcr.io/<you>/docker-app:9d3e7f0c5b...`,
    commonErrors: {
      en: [
        "Building a new image for each environment",
        "Giving write permission to the whole workflow instead of one job",
        "Leaving `main` unprotected, so a red pipeline can be merged",
      ],
      sq: [
        "Ndërtimi i një imazhi të ri për çdo mjedis",
        "Dhënia e lejes për shkrim gjithë workflow-t në vend të një pune",
        "Lënia e `main` pa mbrojtje, kështu që bashkohet edhe një pipeline i kuq",
      ],
    },
    validationChecklist: {
      en: [
        "Explain needs and if in a workflow",
        "Trace an image back to its commit",
        "Block merging when the tests fail",
      ],
      sq: [
        "Shpjegoni needs dhe if në një workflow",
        "Gjeni commit-in nga i cili u ndërtua një imazh",
        "Bllokoni bashkimin kur testet dështojnë",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-7-lesson-4",
    moduleId: "mod-7",
    title: { en: "Deploying to Cloud", sq: "Vendosja në Cloud" },
    content: {
      en: `The last step brings the tested image to users. The goal is a release that is boring: same steps every time, and an easy way back.

Common strategies:

| Strategy | How it works | Good to know |
|---|---|---|
| **Recreate** | Stop the old version, start the new one | Simple, with a short interruption |
| **Rolling** | Replace copies one by one | Two versions run together for a while |
| **Blue/green** | Start a full second environment, then switch traffic | Instant way back, double cost for a while |
| **Canary** | Send a small share of users to the new version first | Needs good monitoring |

Whatever you choose, a deployment has three parts: start the new version, **check that it is healthy**, and **roll back** if it is not. A pipeline that skips the check only tells you that a command ran.

This workflow is started by a person and deploys an image that was already tested:

\`\`\`yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  workflow_dispatch:
    inputs:
      tag:
        description: Image tag (commit SHA) to deploy
        required: true

permissions: {}

concurrency: production

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Deploy over SSH
        env:
          SSH_KEY: \${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: \${{ secrets.DEPLOY_KNOWN_HOSTS }}
          TARGET: \${{ secrets.DEPLOY_TARGET }}
          IMAGE: ghcr.io/\${{ github.repository }}
          TAG: \${{ inputs.tag }}
        run: |
          [[ "$TAG" =~ ^[0-9a-f]{40}$ ]] || { echo "Not a commit SHA"; exit 1; }
          install -m 700 -d ~/.ssh
          printf '%s\\n' "$SSH_KEY" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          printf '%s\\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts
          ssh "$TARGET" "./deploy.sh $IMAGE:$TAG"
\`\`\`

\`environment: production\` lets you require an approval and keeps the production secrets away from other jobs. \`concurrency\` stops two deployments from running at the same time.

When you deploy to AWS, Azure or Google Cloud, prefer **OIDC** to stored keys. The pipeline proves its identity to the cloud and receives a credential that lasts only minutes, so there is no long-lived key to leak.

Database changes need special care, because rolling back the code does not roll back the data. Add new columns first, and remove old ones only in a later release.`,
      sq: `Hapi i fundit e çon imazhin e testuar te përdoruesit. Qëllimi është një publikim i mërzitshëm: të njëjtat hapa çdo herë dhe një rrugë e lehtë kthimi.

Strategjitë e zakonshme:

| Strategjia | Si funksionon | Mirë të dihet |
|---|---|---|
| **Recreate** | Ndalet versioni i vjetër, niset i riu | E thjeshtë, me ndërprerje të shkurtër |
| **Rolling** | Kopjet zëvendësohen një nga një | Dy versione punojnë njëkohësisht për pak kohë |
| **Blue/green** | Niset një mjedis i dytë i plotë, pastaj kalon trafiku | Kthim i menjëhershëm, kosto e dyfishtë për pak kohë |
| **Canary** | Një pjesë e vogël e përdoruesve shkon e para te versioni i ri | Kërkon monitorim të mirë |

Çfarëdo që të zgjidhni, një vendosje ka tri pjesë: nisja e versionit të ri, **kontrolli që është në rregull** dhe **kthimi mbrapsht (rollback)** nëse nuk është. Një pipeline pa këtë kontroll ju tregon vetëm që një komandë u ekzekutua.

Ky workflow niset nga një person dhe vendos një imazh që është testuar tashmë:

\`\`\`yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  workflow_dispatch:
    inputs:
      tag:
        description: Image tag (commit SHA) to deploy
        required: true

permissions: {}

concurrency: production

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Deploy over SSH
        env:
          SSH_KEY: \${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: \${{ secrets.DEPLOY_KNOWN_HOSTS }}
          TARGET: \${{ secrets.DEPLOY_TARGET }}
          IMAGE: ghcr.io/\${{ github.repository }}
          TAG: \${{ inputs.tag }}
        run: |
          [[ "$TAG" =~ ^[0-9a-f]{40}$ ]] || { echo "Not a commit SHA"; exit 1; }
          install -m 700 -d ~/.ssh
          printf '%s\\n' "$SSH_KEY" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          printf '%s\\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts
          ssh "$TARGET" "./deploy.sh $IMAGE:$TAG"
\`\`\`

\`environment: production\` ju lejon të kërkoni miratim dhe i mban sekretet e prodhimit larg punëve të tjera. \`concurrency\` nuk lejon dy vendosje në të njëjtën kohë.

Kur vendosni në AWS, Azure ose Google Cloud, parapëlqeni **OIDC** ndaj çelësave të ruajtur. Pipeline-i ia vërteton identitetin cloud-it dhe merr një kredencial që zgjat vetëm minuta, kështu që nuk ka çelës afatgjatë që mund të rrjedhë.

Ndryshimet në bazën e të dhënave kërkojnë kujdes të veçantë, sepse kthimi i kodit nuk i kthen të dhënat. Së pari shtoni kolonat e reja, dhe të vjetrat hiqini vetëm në një version të mëvonshëm.`,
    },
    labGoal: {
      en: "Write a deployment script that checks health and rolls back by itself, and try it on your computer.",
      sq: "Shkruani një skript vendosjeje që e kontrollon shëndetin dhe kthehet mbrapsht vetë, dhe provojeni në kompjuterin tuaj.",
    },
    instructions: {
      en: `1. In the \`docker-app\` folder make sure the image \`shqipops-web:1.0\` from module 6 exists (\`docker image ls\`). Save this as \`deploy.sh\`:

\`\`\`bash
#!/usr/bin/env bash
# deploy.sh <image>: replaces the app, and goes back if it is not healthy
set -euo pipefail
new="\${1:?Usage: deploy.sh <image>}"
old="$(docker inspect -f '{{.Config.Image}}' app 2>/dev/null || true)"

start() {
  docker rm -f app >/dev/null 2>&1 || true
  docker run -d --name app --restart unless-stopped -p 3000:3000 "$1" >/dev/null
}
healthy() {
  for _ in {1..10}; do
    curl -fsS http://localhost:3000/healthz >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}

docker image inspect "$new" >/dev/null 2>&1 || docker pull "$new"
start "$new"
if healthy; then echo "Deployed $new"; exit 0; fi

echo "$new is not healthy" >&2
if [[ -n "$old" ]]; then
  start "$old"
  if healthy; then echo "Rolled back to $old" >&2; fi
fi
exit 1
\`\`\`

2. Deploy a good version, then a bad one:

\`\`\`bash
chmod +x deploy.sh
./deploy.sh shqipops-web:1.0
./deploy.sh nginx:alpine          # wrong image: must roll back
curl http://localhost:3000/
docker rm -f app
\`\`\`

3. Read the script and find the lines that check health and the line that rolls back.
4. If you own a server, add the workflow from the lesson and the three secrets, then deploy to it. This step is optional.
5. Push the project and submit its address. This completes the module.`,
      sq: `1. Në dosjen \`docker-app\` sigurohuni që ekziston imazhi \`shqipops-web:1.0\` nga moduli 6 (\`docker image ls\`). Ruajeni këtë si \`deploy.sh\`:

\`\`\`bash
#!/usr/bin/env bash
# deploy.sh <image>: replaces the app, and goes back if it is not healthy
set -euo pipefail
new="\${1:?Usage: deploy.sh <image>}"
old="$(docker inspect -f '{{.Config.Image}}' app 2>/dev/null || true)"

start() {
  docker rm -f app >/dev/null 2>&1 || true
  docker run -d --name app --restart unless-stopped -p 3000:3000 "$1" >/dev/null
}
healthy() {
  for _ in {1..10}; do
    curl -fsS http://localhost:3000/healthz >/dev/null 2>&1 && return 0
    sleep 1
  done
  return 1
}

docker image inspect "$new" >/dev/null 2>&1 || docker pull "$new"
start "$new"
if healthy; then echo "Deployed $new"; exit 0; fi

echo "$new is not healthy" >&2
if [[ -n "$old" ]]; then
  start "$old"
  if healthy; then echo "Rolled back to $old" >&2; fi
fi
exit 1
\`\`\`

2. Vendosni një version të mirë, pastaj një të gabuar:

\`\`\`bash
chmod +x deploy.sh
./deploy.sh shqipops-web:1.0
./deploy.sh nginx:alpine          # wrong image: must roll back
curl http://localhost:3000/
docker rm -f app
\`\`\`

3. Lexojeni skriptin dhe gjeni rreshtat që e kontrollojnë shëndetin dhe rreshtin që kthehet mbrapsht.
4. Nëse keni një server, shtoni workflow-n nga mësimi dhe tri sekretet, pastaj vendoseni aty. Ky hap është opsional.
5. Dërgojeni projektin dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `Deployed shqipops-web:1.0
nginx:alpine is not healthy
Rolled back to shqipops-web:1.0
Hello from ShqipOps`,
    commonErrors: {
      en: [
        "Calling a release successful without checking its health",
        "Storing long-lived cloud keys when OIDC is available",
        "Changing the database in a way the old version cannot use",
      ],
      sq: [
        "Quajtja e një publikimi të suksesshëm pa ia kontrolluar shëndetin",
        "Ruajtja e çelësave afatgjatë të cloud-it kur ka OIDC",
        "Ndryshimi i bazës së të dhënave në një mënyrë që versioni i vjetër nuk mund ta përdorë",
      ],
    },
    validationChecklist: {
      en: [
        "Compare rolling, blue/green and canary",
        "Show an automatic rollback",
        "Submit a project with a full pipeline",
      ],
      sq: [
        "Krahasoni rolling, blue/green dhe canary",
        "Tregoni një kthim automatik mbrapsht",
        "Dorëzoni një projekt me pipeline të plotë",
      ],
    },
    version: "1.0.0",
  },
];
