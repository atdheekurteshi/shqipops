import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-10-lesson-1",
    moduleId: "mod-10",
    title: { en: "K8s Architecture", sq: "Arkitektura e K8s" },
    content: {
      en: `**Kubernetes** (K8s) runs containers on a group of machines, called a **cluster**. You tell it the state you want, for example "three copies of this app", and it works all the time to keep it so. If a machine fails, it starts the copies somewhere else.

The cluster has two kinds of parts.

The **control plane** makes the decisions:

- **API server**: the entrance. \`kubectl\` and every other part talk only to it.
- **etcd**: the database that stores the state of the cluster.
- **Scheduler**: chooses a node for each new pod.
- **Controller manager**: compares the wanted state with the real one and corrects differences.

The **worker nodes** run your apps:

- **kubelet**: starts the containers on its node and reports their health.
- **Container runtime**: runs them, usually containerd.
- **kube-proxy** or a similar network component: sends traffic to the right pods.

This constant comparing and correcting is the **reconciliation loop**, the most important idea in Kubernetes. You do not give orders such as "start a container". You declare the result.

To learn, you do not need a cloud. **kind** creates a whole cluster inside Docker on your computer:

\`\`\`bash
kind create cluster --name shqipops
kubectl cluster-info
kubectl get nodes -o wide
kubectl get pods -n kube-system
\`\`\`

Do not use Kubernetes for everything. For one small app on one server, Docker Compose or a PaaS is simpler and cheaper. Kubernetes pays off with many services, several teams or high availability needs.`,
      sq: `**Kubernetes** (K8s) i ekzekuton kontejnerët në një grup makinash, të quajtur **klaster (cluster)**. Ju i tregoni gjendjen që doni, për shembull "tri kopje të këtij aplikacioni", dhe ai punon gjatë gjithë kohës për ta mbajtur ashtu. Nëse një makinë dështon, ai i nis kopjet diku tjetër.

Klasteri ka dy lloje pjesësh.

**Control plane** merr vendimet:

- **API server**: hyrja. \`kubectl\` dhe çdo pjesë tjetër flasin vetëm me të.
- **etcd**: baza e të dhënave që e ruan gjendjen e klasterit.
- **Scheduler**: zgjedh një nyjë për çdo pod të ri.
- **Controller manager**: e krahason gjendjen e dëshiruar me atë reale dhe i korrigjon dallimet.

**Nyjat punëtore (worker nodes)** i ekzekutojnë aplikacionet:

- **kubelet**: i nis kontejnerët në nyjën e vet dhe raporton shëndetin e tyre.
- **Container runtime**: i ekzekuton ata, zakonisht containerd.
- **kube-proxy** ose një komponent i ngjashëm rrjeti: e dërgon trafikun te pod-et e duhura.

Ky krahasim dhe korrigjim i vazhdueshëm quhet **reconciliation loop** dhe është ideja më e rëndësishme në Kubernetes. Ju nuk jepni urdhra si "nis një kontejner". Ju e deklaroni rezultatin.

Për të mësuar nuk ju duhet cloud. **kind** krijon një klaster të tërë brenda Docker në kompjuterin tuaj:

\`\`\`bash
kind create cluster --name shqipops
kubectl cluster-info
kubectl get nodes -o wide
kubectl get pods -n kube-system
\`\`\`

Mos e përdorni Kubernetes për gjithçka. Për një aplikacion të vogël në një server, Docker Compose ose një PaaS është më i thjeshtë dhe më i lirë. Kubernetes ia vlen me shumë shërbime, disa ekipe ose nevojë për disponueshmëri të lartë.`,
    },
    labGoal: {
      en: "Create a local cluster and watch Kubernetes repair itself.",
      sq: "Krijoni një klaster lokal dhe shihni si riparohet vetë Kubernetes.",
    },
    instructions: {
      en: `1. Install Docker, \`kubectl\` and \`kind\` (instructions at kind.sigs.k8s.io). Then create the cluster:

\`\`\`bash
kind create cluster --name shqipops
kubectl cluster-info
kubectl get nodes -o wide
kubectl get pods -n kube-system
\`\`\`

2. In the list of pods, find the API server, etcd, the scheduler and the controller manager.
3. Start three copies, delete them all and look again. New pods with new names replace them:

\`\`\`bash
kubectl create deployment demo --image=nginx:1.29-alpine --replicas=3
kubectl wait --for=condition=Available deployment/demo --timeout=120s
kubectl get pods
kubectl delete pod -l app=demo --wait=false
kubectl get pods
kubectl delete deployment demo
\`\`\`

4. Keep the cluster for the next lessons. To remove it later: \`kind delete cluster --name shqipops\`.`,
      sq: `1. Instaloni Docker, \`kubectl\` dhe \`kind\` (udhëzimet te kind.sigs.k8s.io). Pastaj krijoni klasterin:

\`\`\`bash
kind create cluster --name shqipops
kubectl cluster-info
kubectl get nodes -o wide
kubectl get pods -n kube-system
\`\`\`

2. Në listën e pod-eve gjeni API server, etcd, scheduler dhe controller manager.
3. Nisni tri kopje, fshijini të gjitha dhe shikoni sërish. Pod-e të reja me emra të rinj i zëvendësojnë:

\`\`\`bash
kubectl create deployment demo --image=nginx:1.29-alpine --replicas=3
kubectl wait --for=condition=Available deployment/demo --timeout=120s
kubectl get pods
kubectl delete pod -l app=demo --wait=false
kubectl get pods
kubectl delete deployment demo
\`\`\`

4. Mbajeni klasterin për mësimet e ardhshme. Për ta hequr më vonë: \`kind delete cluster --name shqipops\`.`,
    },
    expectedOutput: `NAME                     STATUS   ROLES           AGE
shqipops-control-plane   Ready    control-plane   60s
NAME                    READY   STATUS              RESTARTS   AGE
demo-6d9f7c8b5d-2xk4p   0/1     ContainerCreating   0          1s
demo-6d9f7c8b5d-9qhzt   1/1     Running             0          1s
demo-6d9f7c8b5d-wm7rs   0/1     ContainerCreating   0          1s`,
    commonErrors: {
      en: [
        "Starting with Kubernetes for a project that fits on one server",
        "Trying to repair a pod by hand instead of changing the wanted state",
      ],
      sq: [
        "Fillimi me Kubernetes për një projekt që ka vend në një server",
        "Përpjekja për ta riparuar një pod me dorë në vend që të ndryshohet gjendja e dëshiruar",
      ],
    },
    validationChecklist: {
      en: [
        "Name the parts of the control plane and what each does",
        "Explain the reconciliation loop",
        "Have a local cluster running",
      ],
      sq: [
        "Përmendni pjesët e control plane dhe çfarë bën secila",
        "Shpjegoni reconciliation loop",
        "Keni një klaster lokal në punë",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-10-lesson-2",
    moduleId: "mod-10",
    title: { en: "Pods, Deployments, & Services", sq: "Pods, Deployments, & Services" },
    content: {
      en: `Three objects appear in almost every Kubernetes project.

A **Pod** is the smallest unit: one or a few containers that share a network address. Pods are temporary and get a new address each time, so you rarely create one directly.

A **Deployment** keeps a number of identical pods running and replaces them gradually when you change the version.

A **Service** gives those pods one stable name and address. It finds them by **labels**, not by name:

\`\`\`yaml
# web.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.28-alpine
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet: { path: /, port: 80 }
          resources:
            requests: { cpu: 50m, memory: 32Mi }
            limits: { memory: 128Mi }
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 80
\`\`\`

The label \`app: web\` appears in three places: the deployment's selector, the pod's labels and the service's selector. If they do not match, the service has no pods behind it. This is the most frequent beginner mistake.

Types of service:

- **ClusterIP** (default): reachable only inside the cluster.
- **NodePort**: opens a port on each node.
- **LoadBalancer**: asks the cloud for a public address.

To route web traffic for several apps by host name and path, use an **Ingress** or its newer replacement, the **Gateway API**.

Two settings you should always include:

- A **readiness probe** tells Kubernetes when a pod can receive traffic. Without it, users reach a pod that is still starting.
- **Resource requests** reserve CPU and memory for scheduling. A **limit** stops one app from using all the memory.

When something does not work, ask in this order:

\`\`\`bash
kubectl get events --sort-by=.lastTimestamp   # what happened recently
kubectl describe pod <name>                   # why a pod does not start
kubectl logs <name>                           # what the app says
kubectl logs <name> --previous                # logs from before a crash
\`\`\``,
      sq: `Tre objekte shfaqen pothuajse në çdo projekt Kubernetes.

Një **Pod** është njësia më e vogël: një ose disa kontejnerë që ndajnë një adresë rrjeti. Pod-et janë të përkohshme dhe marrin adresë të re çdo herë, prandaj rrallë i krijoni drejtpërdrejt.

Një **Deployment** e mban në punë një numër pod-esh identike dhe i zëvendëson gradualisht kur e ndryshoni versionin.

Një **Service** u jep atyre pod-eve një emër dhe adresë të qëndrueshme. Ai i gjen me **etiketa (labels)**, jo me emër:

\`\`\`yaml
# web.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.28-alpine
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet: { path: /, port: 80 }
          resources:
            requests: { cpu: 50m, memory: 32Mi }
            limits: { memory: 128Mi }
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 80
\`\`\`

Etiketa \`app: web\` shfaqet në tri vende: te selector-i i deployment-it, te etiketat e pod-it dhe te selector-i i service-it. Nëse nuk përputhen, service-i nuk ka asnjë pod pas vetes. Ky është gabimi më i shpeshtë i fillestarëve.

Llojet e service-it:

- **ClusterIP** (i parazgjedhur): arrihet vetëm brenda klasterit.
- **NodePort**: hap një port në çdo nyjë.
- **LoadBalancer**: i kërkon cloud-it një adresë publike.

Për ta drejtuar trafikun web të disa aplikacioneve sipas emrit dhe shtegut, përdorni një **Ingress** ose zëvendësuesin e tij më të ri, **Gateway API**.

Dy cilësime që duhet t'i përfshini gjithmonë:

- Një **readiness probe** i tregon Kubernetes-it kur një pod mund të pranojë trafik. Pa të, përdoruesit arrijnë te një pod që ende po niset.
- **Resource requests** rezervojnë CPU dhe memorie për planifikim. Një **limit** nuk e lejon një aplikacion ta përdorë gjithë memorien.

Kur diçka nuk funksionon, pyesni me këtë radhë: çfarë ndodhi së fundi, pse nuk niset pod-i, çfarë thotë aplikacioni dhe çfarë tha para se të rrëzohej.

\`\`\`bash
kubectl get events --sort-by=.lastTimestamp   # what happened recently
kubectl describe pod <name>                   # why a pod does not start
kubectl logs <name>                           # what the app says
kubectl logs <name> --previous                # logs from before a crash
\`\`\``,
    },
    labGoal: {
      en: "Deploy an app, update it without interruption and roll back a bad version.",
      sq: "Vendosni një aplikacion, përditësojeni pa ndërprerje dhe kthejeni mbrapsht një version të keq.",
    },
    instructions: {
      en: `1. Save the file from the lesson as \`web.yaml\`.
2. Run these commands. The third version does not exist, so its rollout is meant to fail:

\`\`\`bash
kubectl apply -f web.yaml
kubectl rollout status deployment/web
kubectl get pods,svc -l app=web
kubectl get endpointslices -l kubernetes.io/service-name=web

kubectl set image deployment/web web=nginx:1.29-alpine
kubectl rollout status deployment/web

kubectl set image deployment/web web=nginx:does-not-exist
kubectl rollout status deployment/web --timeout=20s
kubectl get pods -l app=web
kubectl rollout undo deployment/web
kubectl rollout status deployment/web
\`\`\`

3. While the bad version is active, notice that the old pods still run. Users notice nothing.
4. Open the app: run \`kubectl port-forward service/web 8080:80\` and visit http://localhost:8080.`,
      sq: `1. Ruajeni skedarin nga mësimi si \`web.yaml\`.
2. Ekzekutoni këto komanda. Versioni i tretë nuk ekziston, prandaj vendosja e tij duhet të dështojë:

\`\`\`bash
kubectl apply -f web.yaml
kubectl rollout status deployment/web
kubectl get pods,svc -l app=web
kubectl get endpointslices -l kubernetes.io/service-name=web

kubectl set image deployment/web web=nginx:1.29-alpine
kubectl rollout status deployment/web

kubectl set image deployment/web web=nginx:does-not-exist
kubectl rollout status deployment/web --timeout=20s
kubectl get pods -l app=web
kubectl rollout undo deployment/web
kubectl rollout status deployment/web
\`\`\`

3. Sa është aktiv versioni i keq, vini re se pod-et e vjetra punojnë ende. Përdoruesit nuk vërejnë asgjë.
4. Hapeni aplikacionin: ekzekutoni \`kubectl port-forward service/web 8080:80\` dhe vizitoni http://localhost:8080.`,
    },
    expectedOutput: `deployment "web" successfully rolled out
error: timed out waiting for the condition
web-7c9d8f6b5-abcde   1/1   Running            0   40s
web-5f4b9c7d8-xyz12   0/1   ImagePullBackOff   0   20s
deployment.apps/web rolled back`,
    commonErrors: {
      en: [
        "Labels in the service that do not match the labels of the pods",
        "Leaving out the readiness probe",
        "Editing the cluster by hand and forgetting to update the YAML file",
      ],
      sq: [
        "Etiketa në service që nuk përputhen me etiketat e pod-eve",
        "Lënia jashtë e readiness probe",
        "Ndryshimi i klasterit me dorë dhe harrimi i përditësimit të skedarit YAML",
      ],
    },
    validationChecklist: {
      en: [
        "Explain Pod, Deployment and Service",
        "Update and roll back a deployment",
        "Find the cause when a pod does not start",
      ],
      sq: [
        "Shpjegoni Pod, Deployment dhe Service",
        "Përditësoni dhe kthejeni mbrapsht një deployment",
        "Gjeni shkakun kur një pod nuk niset",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-10-lesson-3",
    moduleId: "mod-10",
    title: { en: "ConfigMaps & Secrets", sq: "ConfigMaps & Secrets" },
    content: {
      en: `The same image should run in every environment. What changes, such as addresses, log level and passwords, comes from outside. Kubernetes has two objects for this.

A **ConfigMap** holds ordinary settings. A **Secret** holds sensitive values, such as passwords and tokens. A pod can read both as environment variables or as files:

\`\`\`yaml
# config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  LOG_LEVEL: info
  GREETING: Miresevini
---
apiVersion: v1
kind: Pod
metadata:
  name: show-config
spec:
  restartPolicy: Never
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "echo $GREETING, level=$LOG_LEVEL; ls /etc/db; wc -c < /etc/db/password"]
      envFrom:
        - configMapRef: { name: app-config }
      volumeMounts:
        - { name: db, mountPath: /etc/db, readOnly: true }
  volumes:
    - name: db
      secret: { secretName: db-login }
\`\`\`

**A Secret is not encrypted by itself.** The values are only encoded in base64, which anyone can reverse. A Secret is safer than a ConfigMap because you can give separate permissions for it, but it needs more protection:

- Never commit a Secret file to Git.
- Limit with RBAC who may read secrets.
- Turn on encryption at rest for etcd. Managed clusters usually offer this.
- For serious projects keep the values in a vault, such as AWS Secrets Manager, Azure Key Vault or HashiCorp Vault, and bring them in with a tool such as **External Secrets Operator**.

What happens when a value changes:

- Files from a volume are updated after a short delay.
- Environment variables are **not** updated until the pod restarts. Run \`kubectl rollout restart deployment/<name>\`.

Prefer files for secrets. Environment variables are easily printed in logs and error reports.`,
      sq: `I njëjti imazh duhet të punojë në çdo mjedis. Ajo që ndryshon, si adresat, niveli i log-eve dhe fjalëkalimet, vjen nga jashtë. Kubernetes ka dy objekte për këtë.

Një **ConfigMap** mban cilësime të zakonshme. Një **Secret** mban vlera të ndjeshme, si fjalëkalime dhe token-a. Një pod mund t'i lexojë të dyja si variabla mjedisi ose si skedarë:

\`\`\`yaml
# config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  LOG_LEVEL: info
  GREETING: Miresevini
---
apiVersion: v1
kind: Pod
metadata:
  name: show-config
spec:
  restartPolicy: Never
  containers:
    - name: app
      image: busybox:1.37
      command: ["sh", "-c", "echo $GREETING, level=$LOG_LEVEL; ls /etc/db; wc -c < /etc/db/password"]
      envFrom:
        - configMapRef: { name: app-config }
      volumeMounts:
        - { name: db, mountPath: /etc/db, readOnly: true }
  volumes:
    - name: db
      secret: { secretName: db-login }
\`\`\`

**Një Secret nuk është i enkriptuar vetvetiu.** Vlerat janë vetëm të koduara në base64, të cilën kushdo mund ta kthejë. Një Secret është më i sigurt se një ConfigMap sepse mund të jepni leje të veçanta për të, por i duhet më shumë mbrojtje:

- Mos e ruani kurrë një skedar Secret në Git.
- Kufizoni me RBAC kush mund t'i lexojë sekretet.
- Aktivizoni enkriptimin e etcd në ruajtje (encryption at rest). Klasterët e menaxhuar zakonisht e ofrojnë.
- Për projekte serioze mbajini vlerat në një kasafortë, si AWS Secrets Manager, Azure Key Vault ose HashiCorp Vault, dhe sillini me një mjet si **External Secrets Operator**.

Çfarë ndodh kur ndryshon një vlerë:

- Skedarët nga një vëllim përditësohen pas një vonese të shkurtër.
- Variablat e mjedisit **nuk** përditësohen derisa pod-i të riniset. Ekzekutoni \`kubectl rollout restart deployment/<name>\`.

Për sekretet parapëlqeni skedarët. Variablat e mjedisit shfaqen lehtë në log-e dhe raporte gabimesh.`,
    },
    labGoal: {
      en: "Give a pod its settings and a password from outside the image.",
      sq: "Jepini një pod-i cilësimet dhe një fjalëkalim nga jashtë imazhit.",
    },
    instructions: {
      en: `1. Save the file from the lesson as \`config.yaml\`. Notice that it contains no password.
2. Create the secret, start the pod and read its output:

\`\`\`bash
kubectl create secret generic db-login \\
  --from-literal=username=app --from-literal=password='example-only'
kubectl apply -f config.yaml
kubectl wait --for=jsonpath='{.status.phase}'=Succeeded pod/show-config --timeout=60s
kubectl logs show-config

kubectl get secret db-login -o jsonpath='{.data.password}'; echo
kubectl get secret db-login -o jsonpath='{.data.password}' | base64 -d; echo
\`\`\`

3. The last two commands show the password first encoded, then readable. That is why access to secrets must be limited.
4. Clean up:

\`\`\`bash
kubectl delete -f config.yaml
kubectl delete secret db-login
\`\`\``,
      sq: `1. Ruajeni skedarin nga mësimi si \`config.yaml\`. Vini re se nuk përmban asnjë fjalëkalim.
2. Krijoni sekretin, nisni pod-in dhe lexoni rezultatin e tij:

\`\`\`bash
kubectl create secret generic db-login \\
  --from-literal=username=app --from-literal=password='example-only'
kubectl apply -f config.yaml
kubectl wait --for=jsonpath='{.status.phase}'=Succeeded pod/show-config --timeout=60s
kubectl logs show-config

kubectl get secret db-login -o jsonpath='{.data.password}'; echo
kubectl get secret db-login -o jsonpath='{.data.password}' | base64 -d; echo
\`\`\`

3. Dy komandat e fundit e tregojnë fjalëkalimin fillimisht të koduar, pastaj të lexueshëm. Prandaj qasja te sekretet duhet të kufizohet.
4. Pastroni:

\`\`\`bash
kubectl delete -f config.yaml
kubectl delete secret db-login
\`\`\``,
    },
    expectedOutput: `Miresevini, level=info
password
username
12
ZXhhbXBsZS1vbmx5
example-only`,
    commonErrors: {
      en: [
        "Believing that base64 is encryption",
        "Committing a Secret with a real password to Git",
        "Changing a ConfigMap and expecting environment variables to change at once",
      ],
      sq: [
        "Besimi se base64 është enkriptim",
        "Ruajtja në Git e një Secret me fjalëkalim të vërtetë",
        "Ndryshimi i një ConfigMap dhe pritja që variablat e mjedisit të ndryshojnë menjëherë",
      ],
    },
    validationChecklist: {
      en: [
        "Choose between ConfigMap and Secret",
        "Explain why a Secret needs extra protection",
        "Pass settings as variables and as files",
      ],
      sq: [
        "Zgjidhni mes ConfigMap dhe Secret",
        "Shpjegoni pse një Secret kërkon mbrojtje shtesë",
        "Kaloni cilësime si variabla dhe si skedarë",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-10-lesson-4",
    moduleId: "mod-10",
    title: { en: "Helm Charts", sq: "Helm Charts" },
    content: {
      en: `A real app needs many YAML files, and they are almost the same for test and production. Copying them leads to mistakes. **Helm** is the package manager for Kubernetes: it packs the files into a **chart** and fills in the differences from settings.

\`\`\`text
shop/
  Chart.yaml          name and version of the chart
  values.yaml         default settings
  templates/          YAML files with placeholders
    deployment.yaml
    service.yaml
\`\`\`

The files in \`templates\` contain placeholders:

\`\`\`yaml
# templates/deployment.yaml (part)
spec:
  replicas: {{ .Values.replicaCount }}
  template:
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
\`\`\`

The vocabulary:

- **Chart**: the package.
- **Values**: the settings. You override the defaults with a file (\`-f prod.yaml\`) or with \`--set\`.
- **Release**: a chart installed in a cluster, with a name. The same chart can be installed many times.
- **Revision**: the number of each change to a release, used for going back.

\`helm upgrade --install\` installs the release if it is missing and updates it if it exists, so pipelines use the same command every time. Adding \`--rollback-on-failure\` returns to the previous revision when an update fails. In Helm 3 this option was called \`--atomic\`.

You will also use charts written by others, for example to install Prometheus. Before that, look at the settings with \`helm show values <chart>\`, and always fix the chart version, so that the next installation gives the same result.

Many teams now go one step further with **GitOps**: a tool such as Argo CD or Flux watches a Git repository and applies the charts in it. Git then shows exactly what should be running.`,
      sq: `Një aplikacion i vërtetë kërkon shumë skedarë YAML, dhe ata janë pothuajse të njëjtë për test dhe prodhim. Kopjimi i tyre sjell gabime. **Helm** është menaxheri i paketave për Kubernetes: i paketon skedarët në një **chart** dhe i plotëson dallimet nga cilësimet.

\`\`\`text
shop/
  Chart.yaml          name and version of the chart
  values.yaml         default settings
  templates/          YAML files with placeholders
    deployment.yaml
    service.yaml
\`\`\`

\`Chart.yaml\` mban emrin dhe versionin, \`values.yaml\` cilësimet e parazgjedhura, dhe \`templates\` skedarët YAML me vende për t'u plotësuar:

\`\`\`yaml
# templates/deployment.yaml (part)
spec:
  replicas: {{ .Values.replicaCount }}
  template:
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
\`\`\`

Fjalori:

- **Chart**: paketa.
- **Values**: cilësimet. Të parazgjedhurat i ndryshoni me një skedar (\`-f prod.yaml\`) ose me \`--set\`.
- **Release**: një chart i instaluar në klaster, me emër. I njëjti chart mund të instalohet shumë herë.
- **Revision**: numri i çdo ndryshimi të një release-i, i përdorur për t'u kthyer mbrapsht.

\`helm upgrade --install\` e instalon release-in nëse mungon dhe e përditëson nëse ekziston, prandaj pipeline-t përdorin gjithmonë të njëjtën komandë. Shtimi i \`--rollback-on-failure\` kthehet te revision-i i mëparshëm kur një përditësim dështon. Në Helm 3 ky opsion quhej \`--atomic\`.

Do të përdorni edhe chart-e të shkruara nga të tjerët, për shembull për të instaluar Prometheus. Para kësaj, shikojini cilësimet me \`helm show values <chart>\` dhe fiksojeni gjithmonë versionin e chart-it, që instalimi i ardhshëm të japë të njëjtin rezultat.

Shumë ekipe shkojnë tani një hap më tej me **GitOps**: një mjet si Argo CD ose Flux e vëzhgon një repozitor Git dhe i zbaton chart-et në të. Atëherë Git tregon saktësisht çfarë duhet të jetë në punë.`,
    },
    labGoal: {
      en: "Create a chart, install it, update it and return to the first version.",
      sq: "Krijoni një chart, instalojeni, përditësojeni dhe kthehuni te versioni i parë.",
    },
    instructions: {
      en: `1. Install Helm (instructions at helm.sh) and use the cluster from the first lesson.
2. Run these commands and compare the two history tables:

\`\`\`bash
helm create shop
helm lint shop
helm template shop shop --set replicaCount=2 | grep -m1 'replicas:'

helm upgrade --install shop ./shop --set image.tag=1.28-alpine --wait --timeout 2m
kubectl get pods -l app.kubernetes.io/instance=shop

helm upgrade shop ./shop --set image.tag=1.29-alpine --set replicaCount=2 --wait
helm history shop
helm rollback shop 1 --wait
helm history shop
helm uninstall shop
\`\`\`

3. Create a file \`prod.yaml\` with \`replicaCount: 3\` and preview the result with \`helm template shop shop -f prod.yaml\`.
4. Push the chart and your \`web.yaml\` to GitHub and submit the address. Then you can delete the cluster with \`kind delete cluster --name shqipops\`. This completes the module.`,
      sq: `1. Instaloni Helm (udhëzimet te helm.sh) dhe përdorni klasterin nga mësimi i parë.
2. Ekzekutoni këto komanda dhe krahasoni dy tabelat e historisë:

\`\`\`bash
helm create shop
helm lint shop
helm template shop shop --set replicaCount=2 | grep -m1 'replicas:'

helm upgrade --install shop ./shop --set image.tag=1.28-alpine --wait --timeout 2m
kubectl get pods -l app.kubernetes.io/instance=shop

helm upgrade shop ./shop --set image.tag=1.29-alpine --set replicaCount=2 --wait
helm history shop
helm rollback shop 1 --wait
helm history shop
helm uninstall shop
\`\`\`

3. Krijoni një skedar \`prod.yaml\` me \`replicaCount: 3\` dhe shikojeni rezultatin me \`helm template shop shop -f prod.yaml\`.
4. Dërgojini chart-in dhe \`web.yaml\` në GitHub dhe dorëzoni adresën. Pastaj mund ta fshini klasterin me \`kind delete cluster --name shqipops\`. Me këtë përfundon moduli.`,
    },
    expectedOutput: `1 chart(s) linted, 0 chart(s) failed
  replicas: 2
REVISION   STATUS       DESCRIPTION
1          superseded   Install complete
2          superseded   Upgrade complete
3          deployed     Rollback to 1`,
    commonErrors: {
      en: [
        "Installing a chart from the internet without reading its values",
        "Changing resources with kubectl after Helm installed them, so the two disagree",
        "Writing passwords in values.yaml",
      ],
      sq: [
        "Instalimi i një chart-i nga interneti pa ia lexuar cilësimet",
        "Ndryshimi i burimeve me kubectl pasi i instaloi Helm, kështu që të dyja nuk përputhen",
        "Shkrimi i fjalëkalimeve te values.yaml",
      ],
    },
    validationChecklist: {
      en: [
        "Explain chart, values, release and revision",
        "Install, upgrade and roll back a release",
        "Submit a chart that passes helm lint",
      ],
      sq: [
        "Shpjegoni chart, values, release dhe revision",
        "Instaloni, përditësoni dhe kthejeni mbrapsht një release",
        "Dorëzoni një chart që e kalon helm lint",
      ],
    },
    version: "1.0.0",
  },
];
