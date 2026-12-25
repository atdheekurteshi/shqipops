import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-6-lesson-1",
    moduleId: "mod-6",
    title: { en: "What are Containers?", sq: "Çfarë janë Kontejnerët?" },
    content: {
      en: `"It works on my machine" is a sentence containers were made to end. A **container** packages an application together with the libraries and settings it needs, so it runs the same way on your laptop, in a test environment and in production.

Two words matter from the start:

- An **image** is the package: a read-only template, for example \`nginx:alpine\`.
- A **container** is a running copy of an image. You can start many from the same one.

A container is an ordinary Linux process that the kernel keeps separate. **Namespaces** limit what it can see (its own files, network and processes), and **cgroups** limit how much memory and CPU it can use.

Images are stored in a **registry**. Docker Hub is the default one. The name \`nginx:alpine\` means the repository \`nginx\` with the **tag** \`alpine\`. If you leave out the tag, Docker uses \`latest\`, which is only a name and can point to a different version tomorrow. In production, always write an exact version.

Containers are **disposable**. Do not log in to a running container and repair it by hand. Change the image and start a new container. Anything written inside a container is lost when it is removed, so data that must survive goes into a volume, which is the topic of the last lesson.

To install Docker, use Docker Desktop on Windows and macOS, or Docker Engine on Linux.`,
      sq: `"Në kompjuterin tim funksionon" është fjalia që kontejnerët u krijuan për ta zhdukur. Një **kontejner** e paketon aplikacionin bashkë me bibliotekat dhe cilësimet që i duhen, kështu që punon njësoj në laptopin tuaj, në mjedisin e testimit dhe në prodhim.

Dy fjalë kanë rëndësi që në fillim:

- Një **imazh (image)** është paketa: një shabllon vetëm për lexim, për shembull \`nginx:alpine\`.
- Një **kontejner (container)** është një kopje në punë e një imazhi. Mund të nisni shumë nga i njëjti imazh.

Kontejneri është një proces i zakonshëm Linux që kerneli e mban të ndarë. **Namespaces** kufizojnë çfarë mund të shohë (skedarët, rrjetin dhe proceset e veta), ndërsa **cgroups** kufizojnë sa memorie dhe CPU mund të përdorë.

Imazhet ruhen në një **regjistër (registry)**. Docker Hub është i parazgjedhuri. Emri \`nginx:alpine\` do të thotë repozitori \`nginx\` me **etiketën (tag)** \`alpine\`. Nëse e lini jashtë etiketën, Docker përdor \`latest\`, që është vetëm një emër dhe nesër mund të tregojë te një version tjetër. Në prodhim shkruani gjithmonë një version të saktë.

Kontejnerët janë **të zëvendësueshëm**. Mos hyni në një kontejner në punë për ta riparuar me dorë. Ndryshoni imazhin dhe nisni një kontejner të ri. Çdo gjë e shkruar brenda kontejnerit humbet kur ai hiqet, prandaj të dhënat që duhet të mbijetojnë shkojnë në një vëllim (volume), tema e mësimit të fundit.

Për instalim përdorni Docker Desktop në Windows dhe macOS, ose Docker Engine në Linux.`,
    },
    labGoal: {
      en: "Run a web server in a container, look inside it and clean up.",
      sq: "Ekzekutoni një server web në kontejner, shikoni brenda tij dhe pastroni pas vetes.",
    },
    instructions: {
      en: `1. Check the installation with \`docker version\`.
2. Run these commands one at a time:

\`\`\`bash
docker run hello-world
docker run -d --name web -p 8080:80 nginx:alpine
docker ps
sleep 1
curl -s http://localhost:8080 | grep title
docker logs web
docker exec web ls /usr/share/nginx/html
docker stop web
docker rm web
docker ps -a
\`\`\`

3. In \`-p 8080:80\`, the first number is the port on your computer and the second is the port in the container. Start the container again on port 9090 and open it in your browser.
4. Remove it with \`docker rm -f web\`.`,
      sq: `1. Kontrolloni instalimin me \`docker version\`.
2. Ekzekutoni këto komanda një nga një. Ato e nisin serverin, i tregojnë log-et, shikojnë brenda tij, pastaj e ndalin dhe e heqin:

\`\`\`bash
docker run hello-world
docker run -d --name web -p 8080:80 nginx:alpine
docker ps
sleep 1
curl -s http://localhost:8080 | grep title
docker logs web
docker exec web ls /usr/share/nginx/html
docker stop web
docker rm web
docker ps -a
\`\`\`

3. Te \`-p 8080:80\`, numri i parë është porti në kompjuterin tuaj dhe i dyti porti në kontejner. Niseni kontejnerin sërish në portin 9090 dhe hapeni në shfletues.
4. Hiqeni me \`docker rm -f web\`.`,
    },
    expectedOutput: `Hello from Docker!
CONTAINER ID   IMAGE          STATUS         PORTS                  NAMES
3f2a9c1b7d4e   nginx:alpine   Up 2 seconds   0.0.0.0:8080->80/tcp   web
<title>Welcome to nginx!</title>
50x.html
index.html`,
    commonErrors: {
      en: [
        "Swapping the two ports in `-p`",
        "Using `latest` in production",
        "Fixing a running container by hand: the change disappears with it",
      ],
      sq: [
        "Ndërrimi i dy porteve te `-p`",
        "Përdorimi i `latest` në prodhim",
        "Riparimi me dorë i një kontejneri në punë: ndryshimi zhduket bashkë me të",
      ],
    },
    validationChecklist: {
      en: [
        "Explain image, container and registry",
        "Run, inspect and remove a container",
        "Read a port mapping",
      ],
      sq: [
        "Shpjegoni imazhin, kontejnerin dhe regjistrin",
        "Ekzekutoni, shqyrtoni dhe hiqni një kontejner",
        "Lexoni një lidhje portesh",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-6-lesson-2",
    moduleId: "mod-6",
    title: { en: "Writing Dockerfiles", sq: "Shkrimi i Dockerfiles" },
    content: {
      en: `A **Dockerfile** is the recipe for an image. Each instruction adds a layer:

\`\`\`dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
\`\`\`

- \`FROM\` chooses the base image. Small ones such as \`alpine\` or \`slim\` have fewer programs and so fewer security problems.
- \`WORKDIR\` sets the folder for the instructions that follow.
- \`COPY\` brings files in, and \`RUN\` executes a command while building.
- \`USER node\` stops the app from running as root.
- \`EXPOSE\` documents the port. It does not publish it.
- \`CMD\` is the command that starts when the container runs.

**Order matters.** Docker reuses a layer from its cache until something in it changes, and then rebuilds everything after it. Dependencies change rarely and code changes often, so copy \`package.json\` and install first, and copy the code last. Otherwise every small edit reinstalls all packages.

A **.dockerignore** file keeps \`node_modules\`, \`.git\` and \`.env\` out of the image. Never put secrets into an image: anyone who can download it can read them, even if a later layer deletes the file.

When an app needs heavy tools only to build, use a **multi-stage build**. The first stage, \`FROM node:24 AS build\`, compiles the app, and the final stage takes only the result with \`COPY --from=build\`. The final image stays small.`,
      sq: `Një **Dockerfile** është receta e një imazhi. Çdo udhëzim shton një shtresë:

\`\`\`dockerfile
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
\`\`\`

- \`FROM\` zgjedh imazhin bazë. Të vegjlit si \`alpine\` ose \`slim\` kanë më pak programe dhe prandaj më pak probleme sigurie.
- \`WORKDIR\` cakton dosjen për udhëzimet që pasojnë.
- \`COPY\` i sjell skedarët brenda, dhe \`RUN\` ekzekuton një komandë gjatë ndërtimit.
- \`USER node\` nuk e lejon aplikacionin të punojë si root.
- \`EXPOSE\` e dokumenton portin. Nuk e publikon atë.
- \`CMD\` është komanda që niset kur ekzekutohet kontejneri.

**Radha ka rëndësi.** Docker e ripërdor një shtresë nga cache-ja derisa diçka në të ndryshon, dhe pastaj rindërton gjithçka pas saj. Varësitë ndryshojnë rrallë dhe kodi shpesh, prandaj së pari kopjoni \`package.json\` dhe instaloni, ndërsa kodin kopjojeni në fund. Përndryshe çdo ndryshim i vogël i riinstalon të gjitha paketat.

Skedari **.dockerignore** i mban \`node_modules\`, \`.git\` dhe \`.env\` jashtë imazhit. Mos vendosni kurrë sekrete në imazh: kushdo që mund ta shkarkojë mund t'i lexojë, edhe nëse një shtresë e mëvonshme e fshin skedarin.

Kur aplikacionit i duhen mjete të rënda vetëm për ndërtim, përdorni **ndërtim me shumë faza (multi-stage build)**. Faza e parë, \`FROM node:24 AS build\`, e kompilon aplikacionin, dhe faza e fundit merr vetëm rezultatin me \`COPY --from=build\`. Imazhi përfundimtar mbetet i vogël.`,
    },
    labGoal: {
      en: "Write a Dockerfile for a Node.js app and run it as a non-root user.",
      sq: "Shkruani një Dockerfile për një aplikacion Node.js dhe ekzekutojeni me një përdorues që nuk është root.",
    },
    instructions: {
      en: `1. Create the app:

\`\`\`bash
mkdir ~/docker-app && cd ~/docker-app
npm init -y
npm pkg set type=module
npm install express
cat > server.js <<'JS'
import express from 'express';
const app = express();
app.get('/', (req, res) => res.send('Hello from ShqipOps\\n'));
app.get('/healthz', (req, res) => res.json({ ok: true }));
app.listen(3000, () => console.log('Listening on 3000'));
JS
printf 'node_modules\\n.git\\n.env\\n' > .dockerignore
\`\`\`

2. Save the Dockerfile from the lesson in the same folder, with the name \`Dockerfile\`.
3. Build and run it:

\`\`\`bash
docker build -t shqipops-web:1.0 .
docker run -d --name app -p 3000:3000 shqipops-web:1.0
sleep 2
curl http://localhost:3000/
docker exec app whoami
docker image ls shqipops-web
docker rm -f app
\`\`\`

4. Change the greeting in \`server.js\` and build again as \`shqipops-web:1.1\`. Find the word \`CACHED\` in the output: \`npm ci\` did not run again.`,
      sq: `1. Krijoni aplikacionin:

\`\`\`bash
mkdir ~/docker-app && cd ~/docker-app
npm init -y
npm pkg set type=module
npm install express
cat > server.js <<'JS'
import express from 'express';
const app = express();
app.get('/', (req, res) => res.send('Hello from ShqipOps\\n'));
app.get('/healthz', (req, res) => res.json({ ok: true }));
app.listen(3000, () => console.log('Listening on 3000'));
JS
printf 'node_modules\\n.git\\n.env\\n' > .dockerignore
\`\`\`

2. Ruajeni Dockerfile-in nga mësimi në të njëjtën dosje, me emrin \`Dockerfile\`.
3. Ndërtojeni dhe ekzekutojeni:

\`\`\`bash
docker build -t shqipops-web:1.0 .
docker run -d --name app -p 3000:3000 shqipops-web:1.0
sleep 2
curl http://localhost:3000/
docker exec app whoami
docker image ls shqipops-web
docker rm -f app
\`\`\`

4. Ndryshoni përshëndetjen te \`server.js\` dhe ndërtojeni sërish si \`shqipops-web:1.1\`. Gjeni fjalën \`CACHED\` në rezultat: \`npm ci\` nuk u ekzekutua përsëri.`,
    },
    expectedOutput: `Hello from ShqipOps
node
IMAGE              ID             DISK USAGE   CONTENT SIZE
shqipops-web:1.0   5b0c6f7f1c2a        240MB         60MB`,
    commonErrors: {
      en: [
        "Writing `COPY . .` before the install step, which makes every build slow",
        "Forgetting `.dockerignore` and copying `.env` into the image",
        "Running the application as root",
      ],
      sq: [
        "Shkrimi i `COPY . .` para hapit të instalimit, gjë që e ngadalëson çdo ndërtim",
        "Harrimi i `.dockerignore` dhe kopjimi i `.env` në imazh",
        "Ekzekutimi i aplikacionit si root",
      ],
    },
    validationChecklist: {
      en: [
        "Explain each instruction in the Dockerfile",
        "Use the layer cache well",
        "Show that the app does not run as root",
      ],
      sq: [
        "Shpjegoni çdo udhëzim në Dockerfile",
        "Përdorni mirë cache-në e shtresave",
        "Tregoni se aplikacioni nuk punon si root",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-6-lesson-3",
    moduleId: "mod-6",
    title: { en: "Docker Compose", sq: "Docker Compose" },
    content: {
      en: `Real applications have several parts: a web app, a database, a cache. Starting each one with a long \`docker run\` command is slow and easy to get wrong. **Docker Compose** describes them all in one file, \`compose.yaml\`:

\`\`\`yaml
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      REDIS_URL: redis://cache:6379
    depends_on:
      cache:
        condition: service_healthy

  cache:
    image: redis:8-alpine
    volumes:
      - cache-data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  cache-data:
\`\`\`

One command, \`docker compose up\`, then creates a network, the volumes and all the containers.

What to notice:

- Services find each other **by name**. The web app connects to \`cache\`, not to an IP address and not to \`localhost\`. Inside a container, \`localhost\` is the container itself.
- \`ports\` is only needed for what you want to open from your computer. Redis has none, so nobody outside can reach it.
- \`depends_on\` with \`service_healthy\` waits until the cache answers. Without the condition, Compose waits only until the container has *started*, which is not the same as ready.
- Older examples begin with \`version: "3"\`. This line is obsolete, so leave it out.

Keep passwords out of the file. Compose reads variables from a \`.env\` file next to it, which you write as \`\${DB_PASSWORD}\`. That \`.env\` file belongs in \`.gitignore\`.

Compose is ideal for development and for small systems on one server. When you need many servers, automatic replacement of failed containers and releases without downtime, you move to Kubernetes.`,
      sq: `Aplikacionet e vërteta kanë disa pjesë: një aplikacion web, një bazë të dhënash, një cache. Nisja e secilës me një komandë të gjatë \`docker run\` është e ngadaltë dhe lehtë gabohet. **Docker Compose** i përshkruan të gjitha në një skedar, \`compose.yaml\`:

\`\`\`yaml
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      REDIS_URL: redis://cache:6379
    depends_on:
      cache:
        condition: service_healthy

  cache:
    image: redis:8-alpine
    volumes:
      - cache-data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  cache-data:
\`\`\`

Pastaj një komandë e vetme, \`docker compose up\`, krijon rrjetin, vëllimet dhe të gjithë kontejnerët.

Çfarë të vëreni:

- Shërbimet gjenden **me emër**. Aplikacioni web lidhet me \`cache\`, jo me një adresë IP dhe jo me \`localhost\`. Brenda një kontejneri, \`localhost\` është vetë kontejneri.
- \`ports\` duhet vetëm për atë që doni ta hapni nga kompjuteri juaj. Redis nuk ka asnjë, prandaj askush nga jashtë nuk e arrin.
- \`depends_on\` me \`service_healthy\` pret derisa cache-ja të përgjigjet. Pa këtë kusht, Compose pret vetëm derisa kontejneri të *niset*, gjë që nuk do të thotë se është gati.
- Shembujt e vjetër fillojnë me \`version: "3"\`. Ky rresht është i vjetruar, prandaj lëreni jashtë.

Mbajini fjalëkalimet jashtë skedarit. Compose i lexon variablat nga një skedar \`.env\` pranë tij, të cilat i shkruani si \`\${DB_PASSWORD}\`. Ai skedar \`.env\` e ka vendin në \`.gitignore\`.

Compose është ideal për zhvillim dhe për sisteme të vogla në një server. Kur ju duhen shumë serverë, zëvendësim automatik i kontejnerëve të dështuar dhe publikime pa ndërprerje, kaloni te Kubernetes.`,
    },
    labGoal: {
      en: "Run a web app together with Redis and count the visits.",
      sq: "Ekzekutoni një aplikacion web bashkë me Redis dhe numëroni vizitat.",
    },
    instructions: {
      en: `1. Change the app from the previous lesson so that it uses Redis:

\`\`\`bash
cd ~/docker-app
npm install redis
cat > server.js <<'JS'
import express from 'express';
import { createClient } from 'redis';
const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();
const app = express();
app.get('/', async (req, res) => {
  const visits = await redis.incr('visits');
  res.send(\`Visits: \${visits}\\n\`);
});
app.listen(3000, () => console.log('Listening on 3000'));
JS
\`\`\`

2. Save the file from the lesson as \`compose.yaml\` in the same folder.
3. Start everything and test it:

\`\`\`bash
docker compose up -d --build
docker compose ps
sleep 3
curl http://localhost:3000/
curl http://localhost:3000/
docker compose logs web
docker compose down
\`\`\`

4. Run \`docker compose up -d\` again and request the page. The number continues, because the data is in a volume. Then run \`docker compose down -v\`, start again, and see what happens.`,
      sq: `1. Ndryshojeni aplikacionin nga mësimi i kaluar që të përdorë Redis:

\`\`\`bash
cd ~/docker-app
npm install redis
cat > server.js <<'JS'
import express from 'express';
import { createClient } from 'redis';
const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();
const app = express();
app.get('/', async (req, res) => {
  const visits = await redis.incr('visits');
  res.send(\`Visits: \${visits}\\n\`);
});
app.listen(3000, () => console.log('Listening on 3000'));
JS
\`\`\`

2. Ruajeni skedarin nga mësimi si \`compose.yaml\` në të njëjtën dosje.
3. Nisni gjithçka dhe testojeni:

\`\`\`bash
docker compose up -d --build
docker compose ps
sleep 3
curl http://localhost:3000/
curl http://localhost:3000/
docker compose logs web
docker compose down
\`\`\`

4. Ekzekutoni sërish \`docker compose up -d\` dhe kërkoni faqen. Numri vazhdon, sepse të dhënat janë në vëllim. Pastaj ekzekutoni \`docker compose down -v\`, nisni nga fillimi dhe shihni çfarë ndodh.`,
    },
    expectedOutput: `NAME                 SERVICE   STATUS
docker-app-cache-1   cache     Up 8 seconds (healthy)
docker-app-web-1     web       Up 2 seconds
Visits: 1
Visits: 2`,
    commonErrors: {
      en: [
        "Connecting to `localhost` from one container to reach another",
        "Running `docker compose down -v` without knowing that it deletes the data",
      ],
      sq: [
        "Lidhja me `localhost` nga një kontejner për të arritur një tjetër",
        "Ekzekutimi i `docker compose down -v` pa ditur se i fshin të dhënat",
      ],
    },
    validationChecklist: {
      en: [
        "Describe services, networks and volumes in a Compose file",
        "Explain why a health check is better than waiting for start",
        "Start and stop the whole system with one command",
      ],
      sq: [
        "Përshkruani shërbimet, rrjetet dhe vëllimet në një skedar Compose",
        "Shpjegoni pse kontrolli i shëndetit është më i mirë se pritja për nisje",
        "Nisni dhe ndalni gjithë sistemin me një komandë",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-6-lesson-4",
    moduleId: "mod-6",
    title: { en: "Networking & Volumes", sq: "Rrjetëzimi & Vëllimet" },
    content: {
      en: `**Networking.** Docker connects containers to virtual networks. On a network that you create, containers reach each other by name. On the default network they do not have this name lookup, so create your own.

| Network | What it does | When to use it |
|---|---|---|
| Your own bridge | Private network with names | Almost always |
| \`host\` | Uses the network of the machine directly | Rarely, for special performance needs |
| \`none\` | No network | Jobs that must be isolated |

Separate networks are also a security tool. Put the database and the API on one network, the API and the proxy on another, and the proxy cannot reach the database at all.

By default, \`-p 8080:80\` opens the port on every network interface of your computer. Use \`-p 127.0.0.1:8080:80\` when only you should reach it.

**Data.** There are two common ways to keep data outside the container:

- A **volume** (\`-v notes:/data\`) is managed by Docker. Use it for databases and anything that must survive.
- A **bind mount** (\`-v "$PWD":/app\`) shows a folder of your computer inside the container. Use it in development, so that code changes appear immediately.

A volume survives when the container is removed, but it is still on one machine. It is **not a backup**. Copy the data regularly to another place, and test that you can restore it.`,
      sq: `**Rrjetëzimi.** Docker i lidh kontejnerët me rrjete virtuale. Në një rrjet që e krijoni vetë, kontejnerët e arrijnë njëri-tjetrin me emër. Në rrjetin e parazgjedhur nuk ka kërkim me emër, prandaj krijoni tuajin.

| Rrjeti | Çfarë bën | Kur përdoret |
|---|---|---|
| Bridge i juaji | Rrjet privat me emra | Pothuajse gjithmonë |
| \`host\` | Përdor drejtpërdrejt rrjetin e makinës | Rrallë, për nevoja të veçanta performance |
| \`none\` | Pa rrjet | Punë që duhet të jenë të izoluara |

Rrjetet e ndara janë edhe mjet sigurie. Vendosni bazën e të dhënave dhe API-në në një rrjet, API-në dhe proxy-n në një tjetër, dhe proxy nuk e arrin fare bazën.

Si parazgjedhje, \`-p 8080:80\` e hap portin në çdo ndërfaqe rrjeti të kompjuterit. Përdorni \`-p 127.0.0.1:8080:80\` kur duhet ta arrini vetëm ju.

**Të dhënat.** Ka dy mënyra të zakonshme për t'i mbajtur të dhënat jashtë kontejnerit:

- Një **vëllim (volume)** (\`-v notes:/data\`) menaxhohet nga Docker. Përdoreni për bazat e të dhënave dhe për çdo gjë që duhet të mbijetojë.
- Një **bind mount** (\`-v "$PWD":/app\`) e tregon një dosje të kompjuterit tuaj brenda kontejnerit. Përdoreni në zhvillim, që ndryshimet e kodit të shfaqen menjëherë.

Vëllimi mbijeton kur hiqet kontejneri, por është ende në një makinë të vetme. Ai **nuk është kopje rezervë**. Kopjojini të dhënat rregullisht në një vend tjetër dhe testoni që mund t'i riktheni.`,
    },
    labGoal: {
      en: "Connect two containers by name, then store data in a volume and back it up.",
      sq: "Lidhni dy kontejnerë me emër, pastaj ruani të dhëna në një vëllim dhe bëni kopje rezervë.",
    },
    instructions: {
      en: `1. Networks. The second \`wget\` is meant to fail, because that container is not on the \`lab\` network:

\`\`\`bash
docker network create lab
docker run -d --name web --network lab nginx:alpine
docker run --rm --network lab alpine wget -qO- http://web | grep title
docker run --rm alpine wget -qO- -T 3 http://web
docker network inspect lab --format '{{range .Containers}}{{.Name}} {{end}}'
docker rm -f web
docker network rm lab
\`\`\`

2. Volumes and a backup:

\`\`\`bash
docker volume create notes
docker run --rm -v notes:/data alpine sh -c 'echo "I survive" > /data/note.txt'
docker run --rm -v notes:/data alpine cat /data/note.txt
docker run --rm -v notes:/data:ro -v "$PWD":/backup alpine \\
  tar -czf /backup/notes.tar.gz -C /data .
ls -l notes.tar.gz
docker volume rm notes
\`\`\`

3. Push the \`docker-app\` folder, with its Dockerfile, \`compose.yaml\` and \`.dockerignore\`, to GitHub.
4. Submit the address with a sentence on how your data survives a restart. This completes the module.`,
      sq: `1. Rrjetet. \`wget\` i dytë duhet të dështojë, sepse ai kontejner nuk është në rrjetin \`lab\`:

\`\`\`bash
docker network create lab
docker run -d --name web --network lab nginx:alpine
docker run --rm --network lab alpine wget -qO- http://web | grep title
docker run --rm alpine wget -qO- -T 3 http://web
docker network inspect lab --format '{{range .Containers}}{{.Name}} {{end}}'
docker rm -f web
docker network rm lab
\`\`\`

2. Vëllimet dhe një kopje rezervë:

\`\`\`bash
docker volume create notes
docker run --rm -v notes:/data alpine sh -c 'echo "I survive" > /data/note.txt'
docker run --rm -v notes:/data alpine cat /data/note.txt
docker run --rm -v notes:/data:ro -v "$PWD":/backup alpine \\
  tar -czf /backup/notes.tar.gz -C /data .
ls -l notes.tar.gz
docker volume rm notes
\`\`\`

3. Dërgojeni dosjen \`docker-app\`, me Dockerfile, \`compose.yaml\` dhe \`.dockerignore\`, në GitHub.
4. Dorëzoni adresën me një fjali se si i mbijetojnë të dhënat tuaja një rinisjeje. Me këtë përfundon moduli.`,
    },
    expectedOutput: `<title>Welcome to nginx!</title>
wget: bad address 'web'
web
I survive
-rw-r--r-- 1 root root 153 Mar  3 11:02 notes.tar.gz`,
    commonErrors: {
      en: [
        "Storing a database inside the container without a volume",
        "Publishing a database port to every interface of the machine",
        "Thinking that a volume is a backup",
      ],
      sq: [
        "Ruajtja e bazës së të dhënave brenda kontejnerit pa vëllim",
        "Publikimi i portit të bazës së të dhënave në çdo ndërfaqe të makinës",
        "Mendimi se vëllimi është kopje rezervë",
      ],
    },
    validationChecklist: {
      en: [
        "Connect containers on your own network",
        "Choose between a volume and a bind mount",
        "Submit a repository that starts with docker compose up",
      ],
      sq: [
        "Lidhni kontejnerë në rrjetin tuaj",
        "Zgjidhni mes vëllimit dhe bind mount",
        "Dorëzoni një repozitor që niset me docker compose up",
      ],
    },
    version: "1.0.0",
  },
];
