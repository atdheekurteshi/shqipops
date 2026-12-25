import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-3-lesson-1",
    moduleId: "mod-3",
    title: { en: "Git Basics (init, add, commit)", sq: "Bazat e Git (init, add, commit)" },
    content: {
      en: `Git records the history of your files. Each saved point is a **commit**: a snapshot with an author, a date, a message and a unique identifier. You can compare commits, return to an old one and see who changed a line and why.

A change passes through three places:

1. **Working directory**: the files you edit.
2. **Staging area**: the changes you selected for the next commit with \`git add\`.
3. **Repository**: the permanent history, written by \`git commit\`.

The staging area lets you split a messy afternoon into clear commits. \`git status\` always tells you what is where, so run it often.

Before the first commit, tell Git who you are:

\`\`\`bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
\`\`\`

A good commit does one thing and its message says what it does, for example \`Fix login timeout\`, not \`changes\` or \`final version 2\`.

Some files must never be committed: passwords, \`.env\` files, and generated folders such as \`node_modules\`. List them in a file called \`.gitignore\`. If a secret is ever pushed, deleting it in a new commit is not enough because it stays in the history. Replace the secret itself.

To undo an edit you have not staged use \`git restore file\`. To undo a commit that others already have use \`git revert\`, which adds a new commit instead of rewriting history.`,
      sq: `Git e regjistron historinë e skedarëve tuaj. Çdo pikë e ruajtur është një **commit**: një pamje e projektit me autor, datë, mesazh dhe identifikues unik. Mund t'i krahasoni commit-et, të ktheheni te një i vjetër dhe të shihni kush e ndryshoi një rresht dhe pse.

Një ndryshim kalon nëpër tri vende:

1. **Direktoria e punës**: skedarët që i redaktoni.
2. **Zona e përgatitjes (staging area)**: ndryshimet që i zgjodhët për commit-in e ardhshëm me \`git add\`.
3. **Repozitori**: historia e përhershme, e shkruar nga \`git commit\`.

Zona e përgatitjes ju lejon ta ndani një pasdite të çrregullt në commit-e të qarta. \`git status\` ju tregon gjithmonë çfarë ndodhet ku, prandaj ekzekutojeni shpesh.

Para commit-it të parë, tregojini Git-it kush jeni:

\`\`\`bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
\`\`\`

Një commit i mirë bën vetëm një gjë dhe mesazhi i tij thotë çfarë bën, për shembull \`Fix login timeout\`, e jo \`changes\` ose \`final version 2\`.

Disa skedarë nuk duhet të ruhen kurrë me commit: fjalëkalimet, skedarët \`.env\` dhe dosjet e gjeneruara si \`node_modules\`. Renditini në një skedar të quajtur \`.gitignore\`. Nëse një sekret dërgohet ndonjëherë, fshirja e tij me një commit të ri nuk mjafton, sepse mbetet në histori. Zëvendësoni vetë sekretin.

Për të zhbërë një ndryshim që nuk e keni përgatitur ende, përdorni \`git restore file\`. Për të zhbërë një commit që e kanë edhe të tjerët, përdorni \`git revert\`, i cili shton një commit të ri në vend që ta rishkruajë historinë.`,
    },
    labGoal: {
      en: "Create a repository and record two clear commits.",
      sq: "Krijoni një repozitor dhe regjistroni dy commit-e të qarta.",
    },
    instructions: {
      en: `1. Set your name and email as shown above. This is needed only once per computer.
2. Run these commands and read the output of each one:

\`\`\`bash
mkdir ~/git-lab && cd ~/git-lab
git init
echo "# Git lab" > README.md
git status --short
git add README.md
git commit -m "Add README"
echo "Learning Git with ShqipOps" >> README.md
git diff
git commit -am "Describe the project"
git log --oneline
\`\`\`

3. Create a file \`.gitignore\` with the line \`.env\`, then create a file called \`.env\`. Check with \`git status\` that Git does not list \`.env\`.
4. Commit the \`.gitignore\` file.`,
      sq: `1. Vendosni emrin dhe email-in siç u tregua më lart. Kjo duhet vetëm një herë për kompjuter.
2. Ekzekutoni këto komanda dhe lexoni rezultatin e secilës:

\`\`\`bash
mkdir ~/git-lab && cd ~/git-lab
git init
echo "# Git lab" > README.md
git status --short
git add README.md
git commit -m "Add README"
echo "Learning Git with ShqipOps" >> README.md
git diff
git commit -am "Describe the project"
git log --oneline
\`\`\`

3. Krijoni një skedar \`.gitignore\` me rreshtin \`.env\`, pastaj krijoni një skedar me emrin \`.env\`. Kontrolloni me \`git status\` që Git nuk e liston \`.env\`.
4. Ruajeni skedarin \`.gitignore\` me commit.`,
    },
    expectedOutput: `?? README.md
[main (root-commit) 4f1c2ab] Add README
 1 file changed, 1 insertion(+)
+Learning Git with ShqipOps
9d3e7f0 Describe the project
4f1c2ab Add README`,
    commonErrors: {
      en: [
        "Running `git add .` without looking, which can include secrets",
        "Expecting `git commit -am` to include new files: it only takes files Git already tracks",
      ],
      sq: [
        "Ekzekutimi i `git add .` pa kontrolluar, gjë që mund të përfshijë sekrete",
        "Pritja që `git commit -am` t'i përfshijë skedarët e rinj: ai merr vetëm skedarët që Git i ndjek tashmë",
      ],
    },
    validationChecklist: {
      en: [
        "Explain working directory, staging area and repository",
        "Write commit messages that say what changed",
        "Keep .env out of Git",
      ],
      sq: [
        "Shpjegoni direktorinë e punës, zonën e përgatitjes dhe repozitorin",
        "Shkruani mesazhe që tregojnë çfarë ndryshoi",
        "Mbajeni .env jashtë Git-it",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-3-lesson-2",
    moduleId: "mod-3",
    title: { en: "Branching & Merging", sq: "Degëzimi & Bashkimi" },
    content: {
      en: `A **branch** is a separate line of work. You can build a feature on it while \`main\` stays clean and ready to release. Creating one is instant, because a branch is only a movable label that points to a commit.

\`\`\`bash
git switch -c feature/contact   # create a branch and move to it
git switch main                 # go back
git merge feature/contact       # bring the work into main
git branch -d feature/contact   # delete the merged branch
\`\`\`

When you merge, one of two things happens:

- **Fast-forward**: \`main\` has not changed since you branched, so Git just moves the label forward. The history stays a straight line.
- **Merge commit**: both branches have new commits, so Git creates a commit with two parents that joins them.

The option \`--no-ff\` always creates a merge commit, which makes it visible that a feature was merged.

You will also hear about **rebase**. \`git rebase main\` replays your commits on top of the newest \`main\`, which gives a straight history. It creates new commits, so never rebase a branch that other people are working on.

Keep branches short-lived. A branch that is a day or two old merges easily. A branch that is a month old has usually drifted far from \`main\`, and merging it is painful. Working in small branches that are merged into \`main\` often is called **trunk-based development**, and it is the style that fits CI/CD best.`,
      sq: `Një **degë (branch)** është një linjë e veçantë pune. Mund të ndërtoni një veçori në të, ndërsa \`main\` mbetet e pastër dhe gati për publikim. Krijimi është i menjëhershëm, sepse dega është vetëm një etiketë e lëvizshme që tregon te një commit.

Komandat më poshtë e krijojnë degën dhe kalojnë në të, kthehen te \`main\`, e bashkojnë punën dhe e fshijnë degën e bashkuar.

\`\`\`bash
git switch -c feature/contact   # create a branch and move to it
git switch main                 # go back
git merge feature/contact       # bring the work into main
git branch -d feature/contact   # delete the merged branch
\`\`\`

Kur bashkoni, ndodh njëra nga dy gjërat:

- **Fast-forward**: \`main\` nuk ka ndryshuar që kur u ndatë, prandaj Git thjesht e lëviz etiketën përpara. Historia mbetet vijë e drejtë.
- **Commit bashkimi (merge commit)**: të dyja degët kanë commit-e të reja, prandaj Git krijon një commit me dy prindër që i lidh.

Opsioni \`--no-ff\` krijon gjithmonë një commit bashkimi, dhe kështu shihet që u bashkua një veçori.

Do të dëgjoni edhe për **rebase**. \`git rebase main\` i rivendos commit-et tuaja mbi versionin më të ri të \`main\`, dhe historia del e drejtë. Ai krijon commit-e të reja, prandaj mos bëni kurrë rebase në një degë ku po punojnë edhe të tjerë.

Mbajini degët jetëshkurtra. Një degë një a dy ditë e vjetër bashkohet lehtë. Një degë një muaj e vjetër zakonisht është larguar shumë nga \`main\`, dhe bashkimi i saj është i mundimshëm. Puna me degë të vogla që bashkohen shpesh në \`main\` quhet **trunk-based development** dhe i përshtatet më së miri CI/CD.`,
    },
    labGoal: {
      en: "Build a change on a branch and merge it into main.",
      sq: "Ndërtoni një ndryshim në një degë dhe bashkojeni në main.",
    },
    instructions: {
      en: `1. Continue in the repository from the previous lesson:

\`\`\`bash
cd ~/git-lab
git switch -c feature/contact
echo "Contact: team@example.com" > contact.md
git add contact.md
git commit -m "Add contact page"
git switch main
ls
git merge --no-ff feature/contact -m "Merge contact page"
ls
git log --oneline --graph
git branch -d feature/contact
\`\`\`

2. Compare the two \`ls\` results. Why was \`contact.md\` missing the first time?
3. Repeat with a branch of your own, this time without \`--no-ff\`, and compare the graph.`,
      sq: `1. Vazhdoni në repozitorin nga mësimi i kaluar:

\`\`\`bash
cd ~/git-lab
git switch -c feature/contact
echo "Contact: team@example.com" > contact.md
git add contact.md
git commit -m "Add contact page"
git switch main
ls
git merge --no-ff feature/contact -m "Merge contact page"
ls
git log --oneline --graph
git branch -d feature/contact
\`\`\`

2. Krahasoni dy rezultatet e \`ls\`. Pse mungonte \`contact.md\` herën e parë?
3. Përsëriteni me një degë tuajën, këtë herë pa \`--no-ff\`, dhe krahasoni grafikun.`,
    },
    expectedOutput: `README.md
README.md  contact.md
*   b71e0d2 Merge contact page
|\\
| * 8a5c914 Add contact page
|/
* 9d3e7f0 Describe the project
* 4f1c2ab Add README`,
    commonErrors: {
      en: [
        "Committing on main because you forgot to switch: check with `git branch --show-current`",
        "Rebasing a branch that others already use",
      ],
      sq: [
        "Commit në main sepse harruat të ndërroni degën: kontrolloni me `git branch --show-current`",
        "Rebase i një dege që e përdorin të tjerët",
      ],
    },
    validationChecklist: {
      en: [
        "Create, merge and delete a branch",
        "Explain fast-forward and merge commit",
        "Say why branches should be short-lived",
      ],
      sq: [
        "Krijoni, bashkoni dhe fshini një degë",
        "Shpjegoni fast-forward dhe merge commit",
        "Tregoni pse degët duhet të jenë jetëshkurtra",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-3-lesson-3",
    moduleId: "mod-3",
    title: { en: "Resolving Conflicts", sq: "Zgjidhja e Konflikteve" },
    content: {
      en: `A **merge conflict** happens when two branches changed the same lines in different ways. Git does not guess which one you want. It stops and asks. A conflict is not an error and nothing is lost.

Git marks the place inside the file:

\`\`\`text
<<<<<<< HEAD
port: 8080
=======
port: 9090
>>>>>>> feature/port
\`\`\`

The part above \`=======\` is from the branch you are on (\`HEAD\`). The part below is from the branch you are merging.

To solve it:

1. Run \`git status\` to see which files are in conflict.
2. Open each file and decide what the final text should be. It can be one side, the other, or a mix.
3. Delete all three marker lines.
4. Run the tests. A file without markers can still be wrong.
5. \`git add\` the file and \`git commit\`.

If you are lost, \`git merge --abort\` takes you back to the moment before the merge.

The important question is not "which side wins?" but "what were both people trying to do?". When you are not sure, ask the author of the other change.

You can avoid most conflicts with small branches, by merging \`main\` into your branch often, and by not mixing formatting changes with real ones.`,
      sq: `Një **konflikt bashkimi (merge conflict)** ndodh kur dy degë i kanë ndryshuar të njëjtat rreshta në mënyra të ndryshme. Git nuk hamendëson cilin e doni. Ai ndalet dhe pyet. Konflikti nuk është gabim dhe asgjë nuk humbet.

Git e shënon vendin brenda skedarit:

\`\`\`text
<<<<<<< HEAD
port: 8080
=======
port: 9090
>>>>>>> feature/port
\`\`\`

Pjesa mbi \`=======\` është nga dega ku ndodheni (\`HEAD\`). Pjesa poshtë është nga dega që po e bashkoni.

Për ta zgjidhur:

1. Ekzekutoni \`git status\` për të parë cilët skedarë janë në konflikt.
2. Hapni secilin skedar dhe vendosni si duhet të jetë teksti përfundimtar. Mund të jetë njëra anë, tjetra ose një përzierje.
3. Fshini të tre rreshtat shënues.
4. Ekzekutoni testet. Një skedar pa shënues mund të jetë prapë i gabuar.
5. Ekzekutoni \`git add\` për skedarin dhe pastaj \`git commit\`.

Nëse humbisni fillin, \`git merge --abort\` ju kthen te momenti para bashkimit.

Pyetja e rëndësishme nuk është "cila anë fiton?", por "çfarë donin të bënin të dy personat?". Kur nuk jeni të sigurt, pyeteni autorin e ndryshimit tjetër.

Shumicën e konflikteve mund t'i shmangni me degë të vogla, duke e bashkuar shpesh \`main\` në degën tuaj dhe duke mos i përzier ndryshimet e formatimit me ato të vërteta.`,
    },
    labGoal: {
      en: "Cause a conflict on purpose and resolve it safely.",
      sq: "Shkaktoni një konflikt me qëllim dhe zgjidheni në mënyrë të sigurt.",
    },
    instructions: {
      en: `1. Create the conflict:

\`\`\`bash
cd ~/git-lab
echo "port: 3000" > config.yml
git add config.yml && git commit -m "Add config"

git switch -c feature/port
echo "port: 9090" > config.yml
git commit -am "Use port 9090"

git switch main
echo "port: 8080" > config.yml
git commit -am "Use port 8080"

git merge feature/port
cat config.yml
\`\`\`

2. Run \`git merge --abort\`, check that the file is back to normal, then run \`git merge feature/port\` again.
3. Resolve it by keeping port 9090:

\`\`\`bash
echo "port: 9090" > config.yml
git add config.yml
git commit -m "Merge feature/port, keep port 9090"
git status
\`\`\``,
      sq: `1. Krijoni konfliktin:

\`\`\`bash
cd ~/git-lab
echo "port: 3000" > config.yml
git add config.yml && git commit -m "Add config"

git switch -c feature/port
echo "port: 9090" > config.yml
git commit -am "Use port 9090"

git switch main
echo "port: 8080" > config.yml
git commit -am "Use port 8080"

git merge feature/port
cat config.yml
\`\`\`

2. Ekzekutoni \`git merge --abort\`, kontrolloni që skedari u kthye në gjendjen normale, pastaj ekzekutoni sërish \`git merge feature/port\`.
3. Zgjidheni duke mbajtur portin 9090:

\`\`\`bash
echo "port: 9090" > config.yml
git add config.yml
git commit -m "Merge feature/port, keep port 9090"
git status
\`\`\``,
    },
    expectedOutput: `Auto-merging config.yml
CONFLICT (content): Merge conflict in config.yml
Automatic merge failed; fix conflicts and then commit the result.
...
On branch main
nothing to commit, working tree clean`,
    commonErrors: {
      en: [
        "Committing the file with `<<<<<<<` markers still inside",
        "Always choosing your own side without reading the other one",
      ],
      sq: [
        "Commit i skedarit me shënuesit `<<<<<<<` ende brenda",
        "Zgjedhja gjithmonë e anës suaj pa e lexuar tjetrën",
      ],
    },
    validationChecklist: {
      en: [
        "Read conflict markers",
        "Abort a merge and start again",
        "Resolve a conflict and finish the merge",
      ],
      sq: [
        "Lexoni shënuesit e konfliktit",
        "Ndërpritni një bashkim dhe filloni sërish",
        "Zgjidhni një konflikt dhe përfundoni bashkimin",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-3-lesson-4",
    moduleId: "mod-3",
    title: { en: "GitHub Workflows", sq: "Flukset e Punës në GitHub" },
    content: {
      en: `Git works on your computer. **GitHub** hosts a shared copy, called a **remote**, and adds tools for working together. \`git push\` sends your commits there and \`git pull\` brings other people's commits to you.

The most common team workflow is **GitHub flow**:

1. Create a branch from \`main\`.
2. Commit and push your work.
3. Open a **pull request (PR)**, a proposal to merge your branch.
4. Automatic checks run and a teammate reviews the code.
5. Merge, delete the branch, and deploy.

A helpful PR is small, says **what** changed and **why**, and explains how it was tested. If it fixes an issue, writing \`Closes #12\` closes that issue when the PR is merged.

When you review someone else's code, comment on the code and not on the person. Say what you would change and why, and make clear which comments must be fixed and which are only suggestions.

Teams protect \`main\` with **branch rules**, for example: no direct pushes, at least one approval, and all checks green. This matters because whatever is in \`main\` can go to production.

For open-source projects where you cannot push, you first make a **fork**, your own copy, and open the PR from there.`,
      sq: `Git punon në kompjuterin tuaj. **GitHub** mban një kopje të përbashkët, të quajtur **remote**, dhe shton mjete për punë ekipore. \`git push\` i dërgon commit-et tuaja atje, dhe \`git pull\` ju sjell commit-et e të tjerëve.

Rrjedha më e zakonshme e punës në ekip është **GitHub flow**:

1. Krijoni një degë nga \`main\`.
2. Bëni commit dhe dërgojeni punën me push.
3. Hapni një **pull request (PR)**, një propozim për ta bashkuar degën tuaj.
4. Kontrollet automatike ekzekutohen dhe një koleg e rishikon kodin.
5. Bashkojeni, fshijeni degën dhe vendoseni versionin e ri.

Një PR i dobishëm është i vogël, tregon **çfarë** ndryshoi dhe **pse**, dhe shpjegon si u testua. Nëse rregullon një issue, shkrimi i \`Closes #12\` e mbyll atë issue kur PR-ja bashkohet.

Kur rishikoni kodin e dikujt tjetër, komentoni kodin e jo personin. Thoni çfarë do të ndryshonit dhe pse, dhe bëjeni të qartë cilat komente duhet të rregullohen e cilat janë vetëm sugjerime.

Ekipet e mbrojnë \`main\` me **rregulla dege (branch rules)**, për shembull: asnjë push i drejtpërdrejtë, të paktën një miratim dhe të gjitha kontrollet të gjelbra. Kjo ka rëndësi, sepse çdo gjë në \`main\` mund të shkojë në prodhim.

Te projektet me burim të hapur ku nuk mund të bëni push, së pari bëni një **fork**, kopjen tuaj, dhe e hapni PR-në prej andej.`,
    },
    labGoal: {
      en: "Publish your repository and merge a change through a pull request.",
      sq: "Publikojeni repozitorin tuaj dhe bashkoni një ndryshim përmes një pull request-i.",
    },
    instructions: {
      en: `1. On github.com create an **empty** public repository named \`git-lab\`, without a README.
2. Connect and push. Replace \`<you>\` with your username. GitHub asks you to sign in through the browser or with a personal access token, because it does not accept your account password here.

\`\`\`bash
git remote add origin https://github.com/<you>/git-lab.git
git push -u origin main
git switch -c docs/about
echo "This project was built during the ShqipOps bootcamp." >> README.md
git commit -am "Explain where the project comes from"
git push -u origin docs/about
\`\`\`

3. Open the link that Git prints, write what changed and why, and create the pull request.
4. Read your own change in the **Files changed** tab, then merge it and delete the branch.
5. Locally run \`git switch main\` and \`git pull\`.
6. Submit the repository address below. This completes the module.`,
      sq: `1. Në github.com krijoni një repozitor publik **bosh** me emrin \`git-lab\`, pa README.
2. Lidheni dhe dërgojeni. Zëvendësoni \`<you>\` me emrin tuaj të përdoruesit. GitHub ju kërkon të hyni përmes shfletuesit ose me një personal access token, sepse këtu nuk e pranon fjalëkalimin e llogarisë.

\`\`\`bash
git remote add origin https://github.com/<you>/git-lab.git
git push -u origin main
git switch -c docs/about
echo "This project was built during the ShqipOps bootcamp." >> README.md
git commit -am "Explain where the project comes from"
git push -u origin docs/about
\`\`\`

3. Hapni lidhjen që e shfaq Git, shkruani çfarë ndryshoi dhe pse, dhe krijoni pull request-in.
4. Lexojeni ndryshimin tuaj te skeda **Files changed**, pastaj bashkojeni dhe fshijeni degën.
5. Në kompjuter ekzekutoni \`git switch main\` dhe \`git pull\`.
6. Dorëzoni adresën e repozitorit më poshtë. Me këtë përfundon moduli.`,
    },
    expectedOutput: `remote: Create a pull request for 'docs/about' on GitHub by visiting:
remote:      https://github.com/<you>/git-lab/pull/new/docs/about
 * [new branch]      docs/about -> docs/about`,
    commonErrors: {
      en: [
        "Opening one pull request with many unrelated changes",
        "Creating the GitHub repository with a README, so the first push is rejected",
        "Pasting an access token into a file or a chat",
      ],
      sq: [
        "Hapja e një pull request-i me shumë ndryshime pa lidhje",
        "Krijimi i repozitorit në GitHub me README, kështu që push-i i parë refuzohet",
        "Vendosja e një token-i në një skedar ose bisedë",
      ],
    },
    validationChecklist: {
      en: [
        "Describe the five steps of GitHub flow",
        "Merge a pull request with a clear description",
        "Submit your git-lab repository",
      ],
      sq: [
        "Përshkruani pesë hapat e GitHub flow",
        "Bashkoni një pull request me përshkrim të qartë",
        "Dorëzoni repozitorin tuaj git-lab",
      ],
    },
    version: "1.0.0",
  },
];
