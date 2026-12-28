import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-4-lesson-1",
    moduleId: "mod-4",
    title: { en: "NPM & Node.js", sq: "NPM & Node.js" },
    content: {
      en: `**Node.js** runs JavaScript outside the browser, and **npm** is its package manager. Even if you never write JavaScript, you will build and deploy Node.js projects, so you need to know how to read one.

The centre of a project is \`package.json\`:

\`\`\`json
{
  "name": "hello-npm",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "test": "node --test"
  },
  "dependencies": {
    "dayjs": "^1.11.0"
  }
}
\`\`\`

- **scripts** are named commands. \`npm test\` and \`npm run build\` work the same way in any project, which is ideal for pipelines.
- **dependencies** are needed when the app runs. **devDependencies** are needed only to build or test it.
- \`^1.11.0\` accepts newer versions below 2.0.0.

Because of that range, two people could get different versions. The file \`package-lock.json\` solves this by recording the exact version of every package. Commit it to Git.

There are two ways to install:

| Command | Use it | What it does |
|---|---|---|
| \`npm install\` | While developing | Can update the lock file |
| \`npm ci\` | In pipelines | Installs exactly what the lock file says, or fails |

\`node_modules\` holds the downloaded packages. It is large and can always be recreated, so it belongs in \`.gitignore\`.

Run \`npm audit\` to see known security problems in your dependencies. Use an **LTS** version of Node.js in production, because it receives fixes for longer.`,
      sq: `**Node.js** e ekzekuton JavaScript jashtë shfletuesit, dhe **npm** është menaxheri i tij i paketave. Edhe nëse nuk shkruani kurrë JavaScript, do të ndërtoni dhe vendosni projekte Node.js, prandaj duhet të dini si të lexoni një të tillë.

Qendra e projektit është \`package.json\`:

\`\`\`json
{
  "name": "hello-npm",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "test": "node --test"
  },
  "dependencies": {
    "dayjs": "^1.11.0"
  }
}
\`\`\`

- **scripts** janë komanda me emër. \`npm test\` dhe \`npm run build\` funksionojnë njësoj në çdo projekt, gjë ideale për pipeline.
- **dependencies** duhen kur aplikacioni punon. **devDependencies** duhen vetëm për ta ndërtuar ose testuar.
- \`^1.11.0\` pranon versione më të reja nën 2.0.0.

Për shkak të këtij intervali, dy persona mund të marrin versione të ndryshme. Skedari \`package-lock.json\` e zgjidh këtë duke regjistruar versionin e saktë të çdo pakete. Ruajeni në Git.

Ka dy mënyra instalimi:

| Komanda | Kur përdoret | Çfarë bën |
|---|---|---|
| \`npm install\` | Gjatë zhvillimit | Mund ta përditësojë skedarin lock |
| \`npm ci\` | Në pipeline | Instalon saktësisht çfarë thotë skedari lock, ose dështon |

\`node_modules\` mban paketat e shkarkuara. Është e madhe dhe mund të rikrijohet gjithmonë, prandaj vendi i saj është në \`.gitignore\`.

Ekzekutoni \`npm audit\` për të parë problemet e njohura të sigurisë në varësitë tuaja. Në prodhim përdorni një version **LTS** të Node.js, sepse merr rregullime për një kohë më të gjatë.`,
    },
    labGoal: {
      en: "Create a Node.js project with a dependency, a script and a test, then reinstall it reproducibly.",
      sq: "Krijoni një projekt Node.js me një varësi, një skript dhe një test, pastaj riinstalojeni në mënyrë të riprodhueshme.",
    },
    instructions: {
      en: `1. Install Node.js LTS from nodejs.org and check it with \`node --version\`.
2. Create the project:

\`\`\`bash
mkdir ~/hello-npm && cd ~/hello-npm
npm init -y
npm pkg set type=module scripts.start="node index.js" scripts.test="node --test"
npm install dayjs
cat > index.js <<'JS'
import dayjs from 'dayjs';
console.log(\`Built on \${dayjs().format('YYYY-MM-DD')}\`);
JS
npm start
\`\`\`

3. Add a test, then delete the packages and install them again from the lock file:

\`\`\`bash
cat > sum.test.js <<'JS'
import test from 'node:test';
import assert from 'node:assert/strict';

test('adds numbers', () => {
  assert.equal(2 + 3, 5);
});
JS
npm test
rm -rf node_modules
npm ci
\`\`\`

4. Open \`package-lock.json\` and find the exact version of \`dayjs\`.`,
      sq: `1. Instaloni Node.js LTS nga nodejs.org dhe kontrollojeni me \`node --version\`.
2. Krijoni projektin:

\`\`\`bash
mkdir ~/hello-npm && cd ~/hello-npm
npm init -y
npm pkg set type=module scripts.start="node index.js" scripts.test="node --test"
npm install dayjs
cat > index.js <<'JS'
import dayjs from 'dayjs';
console.log(\`Built on \${dayjs().format('YYYY-MM-DD')}\`);
JS
npm start
\`\`\`

3. Shtoni një test, pastaj fshini paketat dhe riinstalojini nga skedari lock:

\`\`\`bash
cat > sum.test.js <<'JS'
import test from 'node:test';
import assert from 'node:assert/strict';

test('adds numbers', () => {
  assert.equal(2 + 3, 5);
});
JS
npm test
rm -rf node_modules
npm ci
\`\`\`

4. Hapni \`package-lock.json\` dhe gjeni versionin e saktë të \`dayjs\`.`,
    },
    expectedOutput: `Built on 2026-03-03
✔ adds numbers
ℹ pass 1
ℹ fail 0
added 1 package`,
    commonErrors: {
      en: [
        "Committing `node_modules` to Git",
        "Using `npm install` in a pipeline, which can bring versions nobody tested",
      ],
      sq: [
        "Ruajtja e `node_modules` në Git",
        "Përdorimi i `npm install` në pipeline, gjë që mund të sjellë versione që askush nuk i ka testuar",
      ],
    },
    validationChecklist: {
      en: [
        "Explain package.json and package-lock.json",
        "Say when to use npm ci",
        "Run a script and a test",
      ],
      sq: [
        "Shpjegoni package.json dhe package-lock.json",
        "Tregoni kur përdoret npm ci",
        "Ekzekutoni një skript dhe një test",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-4-lesson-2",
    moduleId: "mod-4",
    title: { en: "Maven & Gradle", sq: "Maven & Gradle" },
    content: {
      en: `Java code is compiled and packed into a **JAR** file before it runs. **Maven** and **Gradle** are the tools that download libraries, compile, test and package the project.

**Maven** describes a project in \`pom.xml\`. Each library is identified by three coordinates:

\`\`\`xml
<dependency>
  <groupId>org.apache.commons</groupId>
  <artifactId>commons-lang3</artifactId>
  <version>3.18.0</version>
</dependency>
\`\`\`

Maven works in a fixed order of phases. Running one phase also runs all the phases before it:

\`validate\` → \`compile\` → \`test\` → \`package\` → \`verify\` → \`install\` → \`deploy\`

So \`mvn package\` compiles, tests and then creates the JAR in the \`target\` folder. \`mvn clean\` deletes that folder.

**Gradle** describes the project in code, in \`build.gradle\` or \`build.gradle.kts\`. It skips work that has not changed, so large projects build faster. Android uses it.

| | Maven | Gradle |
|---|---|---|
| Build file | \`pom.xml\` | \`build.gradle(.kts)\` |
| Style | Fixed conventions | Flexible |
| Build command | \`mvn package\` | \`./gradlew build\` |
| Result in | \`target/\` | \`build/libs/\` |

Many projects include a **wrapper**, \`./mvnw\` or \`./gradlew\`. It downloads the correct version of the tool, so everyone and every pipeline builds with the same one. If you see a wrapper, use it.

A version that ends in \`-SNAPSHOT\` is still in development. Never release a snapshot to production.`,
      sq: `Kodi Java kompilohet dhe paketohet në një skedar **JAR** para se të ekzekutohet. **Maven** dhe **Gradle** janë mjetet që shkarkojnë bibliotekat, kompilojnë, testojnë dhe paketojnë projektin.

**Maven** e përshkruan projektin në \`pom.xml\`. Çdo bibliotekë identifikohet me tri koordinata:

\`\`\`xml
<dependency>
  <groupId>org.apache.commons</groupId>
  <artifactId>commons-lang3</artifactId>
  <version>3.18.0</version>
</dependency>
\`\`\`

Maven punon me fazë në një radhë të caktuar. Ekzekutimi i një faze i ekzekuton edhe të gjitha fazat para saj:

\`validate\` → \`compile\` → \`test\` → \`package\` → \`verify\` → \`install\` → \`deploy\`

Pra \`mvn package\` kompilon, teston dhe pastaj krijon JAR-in në dosjen \`target\`. \`mvn clean\` e fshin atë dosje.

**Gradle** e përshkruan projektin me kod, në \`build.gradle\` ose \`build.gradle.kts\`. Ai e kapërcen punën që nuk ka ndryshuar, prandaj projektet e mëdha ndërtohen më shpejt. Android e përdor atë.

| | Maven | Gradle |
|---|---|---|
| Skedari i ndërtimit | \`pom.xml\` | \`build.gradle(.kts)\` |
| Stili | Konventa fikse | Fleksibël |
| Komanda e ndërtimit | \`mvn package\` | \`./gradlew build\` |
| Rezultati në | \`target/\` | \`build/libs/\` |

Shumë projekte përfshijnë një **wrapper**, \`./mvnw\` ose \`./gradlew\`. Ai e shkarkon versionin e saktë të mjetit, kështu që të gjithë njerëzit dhe pipeline-t ndërtojnë me të njëjtin. Nëse shihni një wrapper, përdoreni.

Një version që mbaron me \`-SNAPSHOT\` është ende në zhvillim. Mos e publikoni kurrë një snapshot në prodhim.`,
    },
    labGoal: {
      en: "Generate a Java project, run its tests and produce a JAR file.",
      sq: "Gjeneroni një projekt Java, ekzekutoni testet e tij dhe prodhoni një skedar JAR.",
    },
    instructions: {
      en: `1. Install a JDK (version 17 or newer) and Maven. On Ubuntu: \`sudo apt install default-jdk maven\`. Check with \`mvn -v\`.
2. Create, build and run a project. The first build downloads many files:

\`\`\`bash
cd ~
mvn -B archetype:generate \\
  -DgroupId=com.example -DartifactId=hello-maven \\
  -DarchetypeGroupId=org.apache.maven.archetypes \\
  -DarchetypeArtifactId=maven-archetype-quickstart \\
  -DarchetypeVersion=1.5
cd hello-maven
mvn -B package
ls target/*.jar
java -cp target/hello-maven-1.0-SNAPSHOT.jar com.example.App
\`\`\`

3. Open \`src/test/java/com/example/AppTest.java\`, change \`assertTrue(true)\` to \`assertTrue(false)\` and run \`mvn -B package\` again. Notice that no new JAR is made when a test fails.
4. Undo the change.`,
      sq: `1. Instaloni një JDK (versioni 17 ose më i ri) dhe Maven. Në Ubuntu: \`sudo apt install default-jdk maven\`. Kontrolloni me \`mvn -v\`.
2. Krijoni, ndërtoni dhe ekzekutoni një projekt. Ndërtimi i parë shkarkon shumë skedarë:

\`\`\`bash
cd ~
mvn -B archetype:generate \\
  -DgroupId=com.example -DartifactId=hello-maven \\
  -DarchetypeGroupId=org.apache.maven.archetypes \\
  -DarchetypeArtifactId=maven-archetype-quickstart \\
  -DarchetypeVersion=1.5
cd hello-maven
mvn -B package
ls target/*.jar
java -cp target/hello-maven-1.0-SNAPSHOT.jar com.example.App
\`\`\`

3. Hapni \`src/test/java/com/example/AppTest.java\`, ndryshoni \`assertTrue(true)\` në \`assertTrue(false)\` dhe ekzekutoni sërish \`mvn -B package\`. Vini re se nuk krijohet JAR i ri kur një test dështon.
4. Kthejeni ndryshimin.`,
    },
    expectedOutput: `[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
target/hello-maven-1.0-SNAPSHOT.jar
Hello World!`,
    commonErrors: {
      en: [
        "Building with `-DskipTests` to hide a failing test",
        "Committing the `target` or `build` folder to Git",
      ],
      sq: [
        "Ndërtimi me `-DskipTests` për ta fshehur një test që dështon",
        "Ruajtja e dosjes `target` ose `build` në Git",
      ],
    },
    validationChecklist: {
      en: [
        "Explain what mvn package does step by step",
        "Find the JAR a build produced",
        "Say why projects include a wrapper",
      ],
      sq: [
        "Shpjegoni hap pas hapi çfarë bën mvn package",
        "Gjeni JAR-in që prodhoi ndërtimi",
        "Tregoni pse projektet përfshijnë një wrapper",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-4-lesson-3",
    moduleId: "mod-4",
    title: { en: "Package Management Concepts", sq: "Konceptet e Menaxhimit të Paketave" },
    content: {
      en: `npm, Maven, pip and apt look different but solve the same problem, and the same ideas apply to all of them.

**Semantic versioning** gives meaning to a version number \`MAJOR.MINOR.PATCH\`:

- **PATCH** (1.4.2 → 1.4.3): bug fixes, safe to take.
- **MINOR** (1.4.2 → 1.5.0): new features that do not break old ones.
- **MAJOR** (1.4.2 → 2.0.0): something you use may stop working.

**Direct and transitive dependencies.** You choose the direct ones. They bring their own, called transitive. One line in your file can add a hundred packages, and a security problem can be in any of them.

**Reproducible builds.** The same source should give the same result tomorrow and on another machine. Lock files, fixed tool versions and a clean build environment make this possible.

**Artifacts and registries.** The output of a build, such as a JAR, an npm package or a container image, is an **artifact**. It is stored in a **registry**: npmjs.com, Maven Central, Docker Hub, or a private one such as Nexus, Artifactory or GitHub Packages.

A key rule in DevOps is **build once, deploy many times**. Build one artifact, test it, and send that same file to test, staging and production. If you rebuild for each environment, what you tested is not what you release.

**Supply-chain safety.** Check the spelling of a package before you install it, prefer packages that are maintained, and let a tool such as Dependabot propose updates.`,
      sq: `npm, Maven, pip dhe apt duken ndryshe, por zgjidhin të njëjtin problem, dhe të njëjtat ide vlejnë për të gjithë.

**Versionimi semantik** i jep kuptim numrit të versionit \`MAJOR.MINOR.PATCH\`:

- **PATCH** (1.4.2 → 1.4.3): rregullime gabimesh, i sigurt për t'u marrë.
- **MINOR** (1.4.2 → 1.5.0): veçori të reja që nuk i prishin të vjetrat.
- **MAJOR** (1.4.2 → 2.0.0): diçka që e përdorni mund të mos funksionojë më.

**Varësitë direkte dhe kalimtare.** Direktet i zgjidhni ju. Ato sjellin të tyret, të quajtura kalimtare (transitive). Një rresht në skedarin tuaj mund të shtojë njëqind paketa, dhe një problem sigurie mund të jetë në cilëndo prej tyre.

**Ndërtime të riprodhueshme.** I njëjti kod duhet të japë të njëjtin rezultat nesër dhe në një makinë tjetër. Këtë e mundësojnë skedarët lock, versionet fikse të mjeteve dhe një mjedis i pastër ndërtimi.

**Artefaktet dhe regjistrat.** Rezultati i një ndërtimi, si një JAR, një paketë npm ose një imazh kontejneri, quhet **artefakt**. Ai ruhet në një **regjistër (registry)**: npmjs.com, Maven Central, Docker Hub, ose një privat si Nexus, Artifactory apo GitHub Packages.

Një rregull kyç në DevOps është **ndërto një herë, vendos shumë herë**. Ndërtoni një artefakt, testojeni dhe dërgojeni po atë skedar në test, staging dhe prodhim. Nëse e rindërtoni për çdo mjedis, ajo që testuat nuk është ajo që publikoni.

**Siguria e zinxhirit të furnizimit.** Kontrolloni drejtshkrimin e paketës para se ta instaloni, parapëlqeni paketat që mirëmbahen dhe lejoni një mjet si Dependabot të propozojë përditësime.`,
    },
    labGoal: {
      en: "Inspect the dependencies of a project and turn it into a versioned artifact.",
      sq: "Shqyrtoni varësitë e një projekti dhe ktheni atë në një artefakt me version.",
    },
    instructions: {
      en: `1. Use the project from the first lesson and run:

\`\`\`bash
cd ~/hello-npm
npm ls --all          # the whole dependency tree
npm outdated          # newer versions that exist
npm audit             # known security problems
npm version minor --no-git-tag-version
npm pack              # create the package file
\`\`\`

2. Look at the name of the \`.tgz\` file. It contains the package name and the version.
3. List its content with \`tar -tzf hello-npm-1.1.0.tgz\`.
4. Write in your README: which of your dependencies are direct, and which version change (patch, minor or major) you would test most carefully.
5. Push the project to GitHub without \`node_modules\` and submit the address. This completes the module.`,
      sq: `1. Përdorni projektin nga mësimi i parë dhe ekzekutoni komandat më poshtë. Me radhë, ato tregojnë pemën e varësive, versionet më të reja, problemet e njohura të sigurisë, rrisin versionin dhe krijojnë paketën:

\`\`\`bash
cd ~/hello-npm
npm ls --all          # the whole dependency tree
npm outdated          # newer versions that exist
npm audit             # known security problems
npm version minor --no-git-tag-version
npm pack              # create the package file
\`\`\`

2. Shikoni emrin e skedarit \`.tgz\`. Ai përmban emrin e paketës dhe versionin.
3. Listoni përmbajtjen e tij me \`tar -tzf hello-npm-1.1.0.tgz\`.
4. Shkruani në README: cilat varësi i keni direkte dhe cilin ndryshim versioni (patch, minor apo major) do ta testonit më me kujdes.
5. Dërgojeni projektin në GitHub pa \`node_modules\` dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `hello-npm@1.0.0 /home/student/hello-npm
└── dayjs@1.11.18
found 0 vulnerabilities
v1.1.0
hello-npm-1.1.0.tgz`,
    commonErrors: {
      en: [
        "Building a new artifact for every environment",
        "Taking a major update without reading its release notes",
      ],
      sq: [
        "Ndërtimi i një artefakti të ri për çdo mjedis",
        "Marrja e një përditësimi major pa i lexuar shënimet e publikimit",
      ],
    },
    validationChecklist: {
      en: [
        "Read a version number and predict the risk",
        "Explain transitive dependencies",
        "Submit a project with a lock file and no node_modules",
      ],
      sq: [
        "Lexoni një numër versioni dhe parashikoni rrezikun",
        "Shpjegoni varësitë kalimtare",
        "Dorëzoni një projekt me skedar lock dhe pa node_modules",
      ],
    },
    version: "1.0.0",
  },
];
