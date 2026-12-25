import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-14-lesson-1",
    moduleId: "mod-14",
    title: { en: "Prometheus Architecture", sq: "Arkitektura e Prometheus" },
    content: {
      en: `Monitoring answers two questions: is the system healthy now, and what changed before it broke? **Prometheus** is the most widely used open-source tool for this, above all with Kubernetes.

Prometheus works by **pulling**. Every few seconds it visits each application at an address such as \`/metrics\` and reads plain text:

\`\`\`text
# HELP http_requests_total Number of HTTP requests.
# TYPE http_requests_total counter
http_requests_total{method="GET",status="200"} 1027
http_requests_total{method="GET",status="500"} 3
\`\`\`

A **metric** has a name, **labels** in braces and a value. Each combination of labels is its own **time series**.

There are four types:

- **Counter**: only goes up, such as the number of requests.
- **Gauge**: goes up and down, such as memory in use.
- **Histogram**: counts values in ranges, such as request duration.
- **Summary**: similar, but calculated in the application.

The parts of the system:

- **Prometheus server**: collects and stores the data and answers queries.
- **Exporters**: translate for programs that have no metrics of their own. **Node Exporter** covers Linux servers.
- **Alertmanager**: sends notifications.
- **Grafana**: shows graphs.

A small system in Docker Compose:

\`\`\`yaml
# compose.yaml
services:
  prometheus:
    image: prom/prometheus:v3.17.0
    ports: ["127.0.0.1:9090:9090"]
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - prometheus-data:/prometheus

  node-exporter:
    image: prom/node-exporter:v1.13.1

volumes:
  prometheus-data:
\`\`\`

\`\`\`yaml
# prometheus/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
\`\`\`

Be careful with labels. A label with many possible values, such as a user ID, creates millions of time series and can bring Prometheus down.

Start with the **four golden signals**: latency, traffic, errors and saturation (how full the system is).`,
      sq: `Monitorimi u përgjigjet dy pyetjeve: a është sistemi në rregull tani, dhe çfarë ndryshoi para se të prishej? **Prometheus** është mjeti me burim të hapur më i përdorur për këtë, sidomos me Kubernetes.

Prometheus punon duke **tërhequr (pull)**. Çdo disa sekonda viziton çdo aplikacion në një adresë si \`/metrics\` dhe lexon tekst të thjeshtë:

\`\`\`text
# HELP http_requests_total Number of HTTP requests.
# TYPE http_requests_total counter
http_requests_total{method="GET",status="200"} 1027
http_requests_total{method="GET",status="500"} 3
\`\`\`

Një **metrikë** ka një emër, **etiketa (labels)** në kllapa dhe një vlerë. Çdo kombinim etiketash është një **seri kohore** më vete.

Ka katër tipe:

- **Counter**: vetëm rritet, si numri i kërkesave.
- **Gauge**: rritet dhe ulet, si memoria në përdorim.
- **Histogram**: i numëron vlerat sipas intervaleve, si kohëzgjatja e kërkesave.
- **Summary**: e ngjashme, por e llogaritur në aplikacion.

Pjesët e sistemit:

- **Serveri Prometheus**: i mbledh dhe i ruan të dhënat dhe u përgjigjet kërkesave.
- **Exporters**: përkthejnë për programet që nuk kanë metrika vetë. **Node Exporter** i mbulon serverët Linux.
- **Alertmanager**: dërgon njoftime.
- **Grafana**: shfaq grafikë.

Një sistem i vogël në Docker Compose:

\`\`\`yaml
# compose.yaml
services:
  prometheus:
    image: prom/prometheus:v3.17.0
    ports: ["127.0.0.1:9090:9090"]
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - prometheus-data:/prometheus

  node-exporter:
    image: prom/node-exporter:v1.13.1

volumes:
  prometheus-data:
\`\`\`

\`\`\`yaml
# prometheus/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
\`\`\`

Kini kujdes me etiketat. Një etiketë me shumë vlera të mundshme, si ID-ja e përdoruesit, krijon miliona seri kohore dhe mund ta rrëzojë Prometheus-in.

Filloni me **katër sinjalet e arta (golden signals)**: vonesa, trafiku, gabimet dhe ngopja (sa i mbushur është sistemi).`,
    },
    labGoal: {
      en: "Start Prometheus and collect metrics from a Linux machine.",
      sq: "Nisni Prometheus dhe mblidhni metrika nga një makinë Linux.",
    },
    instructions: {
      en: `1. Create the project and start it:

\`\`\`bash
mkdir -p ~/monitoring/prometheus && cd ~/monitoring
# save the two files from the lesson, then:
docker compose up -d
sleep 20
curl -s http://localhost:9090/metrics | grep '^prometheus_build_info'
curl -s 'http://localhost:9090/api/v1/query?query=up'
\`\`\`

2. Open http://localhost:9090, go to **Status → Target health** and check that both targets are \`UP\`.
3. In the query field write \`node_memory_MemAvailable_bytes\` and press **Execute**.
4. Keep the project. The next three lessons add to it.`,
      sq: `1. Krijoni projektin, ruajini dy skedarët nga mësimi dhe niseni:

\`\`\`bash
mkdir -p ~/monitoring/prometheus && cd ~/monitoring
# save the two files from the lesson, then:
docker compose up -d
sleep 20
curl -s http://localhost:9090/metrics | grep '^prometheus_build_info'
curl -s 'http://localhost:9090/api/v1/query?query=up'
\`\`\`

2. Hapni http://localhost:9090, shkoni te **Status → Target health** dhe kontrolloni që të dy objektivat janë \`UP\`.
3. Në fushën e kërkesës shkruani \`node_memory_MemAvailable_bytes\` dhe shtypni **Execute**.
4. Mbajeni projektin. Tre mësimet e ardhshme shtojnë në të.`,
    },
    expectedOutput: `prometheus_build_info{branch="HEAD",...,version="3.17.0"} 1
{"status":"success","data":{"resultType":"vector","result":[
  {"metric":{"__name__":"up","instance":"localhost:9090","job":"prometheus"},"value":[1772532000,"1"]},
  {"metric":{"__name__":"up","instance":"node-exporter:9100","job":"node"},"value":[1772532000,"1"]}]}}`,
    commonErrors: {
      en: [
        "Using `localhost:9100` as a target from inside the Prometheus container",
        "Adding labels with unlimited values, such as emails or IDs",
        "Opening Prometheus to the internet: it has no login by default",
      ],
      sq: [
        "Përdorimi i `localhost:9100` si objektiv nga brenda kontejnerit të Prometheus",
        "Shtimi i etiketave me vlera të pakufizuara, si email-e ose ID",
        "Hapja e Prometheus-it në internet: si parazgjedhje nuk ka kyçje",
      ],
    },
    validationChecklist: {
      en: [
        "Explain the pull model",
        "Tell a counter from a gauge",
        "See both targets as UP",
      ],
      sq: [
        "Shpjegoni modelin pull",
        "Dalloni një counter nga një gauge",
        "Shihni të dy objektivat si UP",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-14-lesson-2",
    moduleId: "mod-14",
    title: { en: "PromQL Basics", sq: "Bazat e PromQL" },
    content: {
      en: `**PromQL** is the language for asking Prometheus questions. You begin with the name of a metric and narrow it down with labels:

\`\`\`text
up                                   all targets: 1 is up, 0 is down
up{job="node"}                       only one job
node_filesystem_avail_bytes{mountpoint=~"/|/home"}     regular expression
\`\`\`

This returns the newest value of each series. If you add a time range, such as \`[5m]\`, you receive all values of the last five minutes, which is what functions like \`rate\` need.

**Counters need \`rate\`.** A counter that shows 1,482,113 requests says little. How fast it grows is what matters:

\`\`\`text
rate(prometheus_http_requests_total[5m])
sum by (code) (rate(prometheus_http_requests_total[5m]))
\`\`\`

\`rate(...[5m])\` gives the average increase per second over five minutes. It also copes with a counter that starts again from zero after a restart. Choose a range of at least four times the scrape interval. With 15 seconds, use \`[1m]\` or more.

**Aggregation** joins many series: \`sum\`, \`avg\`, \`max\`, \`count\`. The part \`by (code)\` keeps one result for each status code.

The order matters: first \`rate\`, then \`sum\`. If you add counters together first, a restart of one server looks like a fall in the total and the result is wrong.

Queries you will use again and again:

\`\`\`text
# CPU use in percent
100 * (1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])))

# memory use in percent
100 * (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)

# share of requests that failed
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))

# 95% of requests are faster than this
histogram_quantile(0.95, sum by (le) (rate(prometheus_http_request_duration_seconds_bucket[5m])))
\`\`\`

Look at percentiles, such as the 95th, rather than averages. An average of 200 ms can hide that one in twenty users waits five seconds.`,
      sq: `**PromQL** është gjuha për t'i bërë pyetje Prometheus-it. Filloni me emrin e një metrike dhe e ngushtoni me etiketa. Shembujt më poshtë kthejnë të gjitha objektivat, vetëm një punë, dhe një përputhje me shprehje të rregullt:

\`\`\`text
up                                   all targets: 1 is up, 0 is down
up{job="node"}                       only one job
node_filesystem_avail_bytes{mountpoint=~"/|/home"}     regular expression
\`\`\`

Kjo kthen vlerën më të re të çdo serie. Nëse shtoni një interval kohor, si \`[5m]\`, merrni të gjitha vlerat e pesë minutave të fundit, gjë që u duhet funksioneve si \`rate\`.

**Counter-ët kanë nevojë për \`rate\`.** Një counter që tregon 1.482.113 kërkesa thotë pak. Ka rëndësi sa shpejt rritet:

\`\`\`text
rate(prometheus_http_requests_total[5m])
sum by (code) (rate(prometheus_http_requests_total[5m]))
\`\`\`

\`rate(...[5m])\` jep rritjen mesatare për sekondë gjatë pesë minutave. Ai e përballon edhe një counter që fillon sërish nga zeroja pas një rinisjeje. Zgjidhni një interval të paktën katër herë sa intervali i mbledhjes. Me 15 sekonda, përdorni \`[1m]\` ose më shumë.

**Agregimi** i bashkon shumë seri: \`sum\`, \`avg\`, \`max\`, \`count\`. Pjesa \`by (code)\` mban një rezultat për çdo kod statusi.

Radha ka rëndësi: së pari \`rate\`, pastaj \`sum\`. Nëse i mblidhni counter-ët më parë, rinisja e një serveri duket si rënie e totalit dhe rezultati del i gabuar.

Kërkesa që do t'i përdorni vazhdimisht: përdorimi i CPU-së, përdorimi i memories, pjesa e kërkesave të dështuara dhe koha nën të cilën janë 95% e kërkesave.

\`\`\`text
# CPU use in percent
100 * (1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m])))

# memory use in percent
100 * (1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)

# share of requests that failed
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))

# 95% of requests are faster than this
histogram_quantile(0.95, sum by (le) (rate(prometheus_http_request_duration_seconds_bucket[5m])))
\`\`\`

Shikoni percentilet, si i 95-ti, në vend të mesatareve. Një mesatare prej 200 ms mund ta fshehë faktin që një në njëzet përdorues pret pesë sekonda.`,
    },
    labGoal: {
      en: "Write queries that show traffic, CPU and memory.",
      sq: "Shkruani kërkesa që tregojnë trafikun, CPU-në dhe memorien.",
    },
    instructions: {
      en: `1. Create some traffic and read the result:

\`\`\`bash
for i in $(seq 50); do curl -s -o /dev/null 'http://localhost:9090/api/v1/query?query=up'; done
sleep 30
curl -sG http://localhost:9090/api/v1/query \\
  --data-urlencode 'query=sum by (code) (rate(prometheus_http_requests_total[5m]))'
\`\`\`

2. In the browser at http://localhost:9090 try the CPU, memory and 95% queries from the lesson, and open the **Graph** tab.
3. Compare \`prometheus_http_requests_total\` with its \`rate\`. Which one is useful on a graph?
4. The error query uses \`http_requests_total\`, which your system does not have. Rewrite it for \`prometheus_http_requests_total\`, where the label is called \`code\`.`,
      sq: `1. Krijoni pak trafik dhe lexoni rezultatin:

\`\`\`bash
for i in $(seq 50); do curl -s -o /dev/null 'http://localhost:9090/api/v1/query?query=up'; done
sleep 30
curl -sG http://localhost:9090/api/v1/query \\
  --data-urlencode 'query=sum by (code) (rate(prometheus_http_requests_total[5m]))'
\`\`\`

2. Në shfletues te http://localhost:9090 provoni kërkesat për CPU, memorie dhe 95% nga mësimi, dhe hapni skedën **Graph**.
3. Krahasoni \`prometheus_http_requests_total\` me \`rate\` të tij. Cili është i dobishëm në grafik?
4. Kërkesa për gabimet përdor \`http_requests_total\`, që sistemi juaj nuk e ka. Rishkruajeni për \`prometheus_http_requests_total\`, ku etiketa quhet \`code\`.`,
    },
    expectedOutput: `{"status":"success","data":{"resultType":"vector","result":[
  {"metric":{"code":"200"},"value":[1772532060,"0.61"]}]}}`,
    commonErrors: {
      en: [
        "Drawing a raw counter instead of its rate",
        "Writing `rate(sum(...))` instead of `sum(rate(...))`",
        "Choosing a range shorter than the scrape interval, which returns nothing",
      ],
      sq: [
        "Vizatimi i një counter-i të papërpunuar në vend të rate",
        "Shkrimi i `rate(sum(...))` në vend të `sum(rate(...))`",
        "Zgjedhja e një intervali më të shkurtër se ai i mbledhjes, që nuk kthen asgjë",
      ],
    },
    validationChecklist: {
      en: [
        "Filter a metric with labels",
        "Explain why counters need rate",
        "Write a query for the error share",
      ],
      sq: [
        "Filtroni një metrikë me etiketa",
        "Shpjegoni pse counter-ët kanë nevojë për rate",
        "Shkruani një kërkesë për pjesën e gabimeve",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-14-lesson-3",
    moduleId: "mod-14",
    title: { en: "Grafana Dashboards", sq: "Pultet e Grafana" },
    content: {
      en: `Prometheus stores the numbers and **Grafana** makes them readable. It connects to many systems, called **data sources**, and shows them in **dashboards** made of **panels**.

Add this service to the \`compose.yaml\` of the project, and \`grafana-data:\` to the list under \`volumes\`:

\`\`\`yaml
  grafana:
    image: grafana/grafana:13.4.1
    ports: ["127.0.0.1:3001:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: \${GRAFANA_PASSWORD:?Set GRAFANA_PASSWORD in .env}
    volumes:
      - ./grafana/datasources:/etc/grafana/provisioning/datasources:ro
      - grafana-data:/var/lib/grafana
\`\`\`

You could add the data source by clicking, but a file is better, because the setup can be repeated and is in Git. Grafana calls this **provisioning**:

\`\`\`yaml
# grafana/datasources/prometheus.yml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    uid: prometheus
    url: http://prometheus:9090
    isDefault: true
\`\`\`

How to make a dashboard that helps at three in the morning:

- **Put the user first.** At the top show whether the service works: traffic, errors, response time. CPU and memory come below.
- **One question per dashboard.** Forty panels answer nothing.
- **Choose the right panel**: *Time series* for change over time, *Stat* for one number, *Gauge* for how full something is, *Table* for lists.
- **Set units and thresholds.** \`4123168604\` says nothing, while \`3.84 GiB\` in yellow does.
- **Use variables.** With \`$instance\`, one dashboard serves all servers.

You do not need to start from zero. On grafana.com there are thousands of ready dashboards. Number **1860**, *Node Exporter Full*, is the classic one for Linux servers.

When a dashboard is finished, export it as JSON and keep it in Git. Otherwise it exists only in the Grafana database.`,
      sq: `Prometheus i ruan numrat, dhe **Grafana** i bën të lexueshëm. Ajo lidhet me shumë sisteme, të quajtura **burime të dhënash (data sources)**, dhe i tregon në **pulte (dashboards)** të përbërë nga **panele**.

Shtojeni këtë shërbim te \`compose.yaml\` i projektit, dhe \`grafana-data:\` te lista nën \`volumes\`:

\`\`\`yaml
  grafana:
    image: grafana/grafana:13.4.1
    ports: ["127.0.0.1:3001:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: \${GRAFANA_PASSWORD:?Set GRAFANA_PASSWORD in .env}
    volumes:
      - ./grafana/datasources:/etc/grafana/provisioning/datasources:ro
      - grafana-data:/var/lib/grafana
\`\`\`

Burimin e të dhënave mund ta shtonit me klikime, por një skedar është më i mirë, sepse vendosja mund të përsëritet dhe është në Git. Grafana e quan këtë **provisioning**:

\`\`\`yaml
# grafana/datasources/prometheus.yml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    uid: prometheus
    url: http://prometheus:9090
    isDefault: true
\`\`\`

Si të bëni një pult që ndihmon në orën tre të natës:

- **Vendoseni përdoruesin të parin.** Në krye tregoni nëse shërbimi funksionon: trafiku, gabimet, koha e përgjigjes. CPU dhe memoria vijnë poshtë.
- **Një pyetje për pult.** Dyzet panele nuk i përgjigjen asgjëje.
- **Zgjidhni panelin e duhur**: *Time series* për ndryshimin në kohë, *Stat* për një numër, *Gauge* për sa e mbushur është diçka, *Table* për lista.
- **Vendosni njësi dhe pragje.** \`4123168604\` nuk thotë asgjë, ndërsa \`3.84 GiB\` me të verdhë po.
- **Përdorni variabla.** Me \`$instance\`, një pult u shërben të gjithë serverëve.

Nuk keni pse të filloni nga zeroja. Në grafana.com ka mijëra pulte të gatshme. Numri **1860**, *Node Exporter Full*, është klasiku për serverët Linux.

Kur pulti është gati, eksportojeni si JSON dhe mbajeni në Git. Përndryshe ekziston vetëm në bazën e të dhënave të Grafana-s.`,
    },
    labGoal: {
      en: "Connect Grafana to Prometheus and build a small dashboard.",
      sq: "Lidheni Grafana me Prometheus dhe ndërtoni një pult të vogël.",
    },
    instructions: {
      en: `1. Extend the project and start it:

\`\`\`bash
cd ~/monitoring
mkdir -p grafana/datasources
echo "GRAFANA_PASSWORD=$(openssl rand -hex 12)" > .env
echo ".env" > .gitignore
# save the data source file, add the grafana service and the grafana-data volume
docker compose up -d
sleep 20
curl -s http://localhost:3001/api/health
cat .env
\`\`\`

2. Open http://localhost:3001 and sign in as \`admin\` with the password from \`.env\`.
3. Create a dashboard with three panels, using the queries from the previous lesson: CPU use (Time series, unit *Percent (0-100)*), memory use (Gauge, threshold 80) and \`up\` (Stat).
4. Import the ready dashboard: **Dashboards → New → Import**, number \`1860\`.
5. Export your own dashboard as JSON to \`grafana/dashboards/overview.json\`.`,
      sq: `1. Zgjerojeni projektin, ruajeni skedarin e burimit të të dhënave dhe shtoni shërbimin e vëllimin e Grafana-s. Pastaj niseni:

\`\`\`bash
cd ~/monitoring
mkdir -p grafana/datasources
echo "GRAFANA_PASSWORD=$(openssl rand -hex 12)" > .env
echo ".env" > .gitignore
# save the data source file, add the grafana service and the grafana-data volume
docker compose up -d
sleep 20
curl -s http://localhost:3001/api/health
cat .env
\`\`\`

2. Hapni http://localhost:3001 dhe kyçuni si \`admin\` me fjalëkalimin nga \`.env\`.
3. Krijoni një pult me tri panele, me kërkesat nga mësimi i kaluar: përdorimi i CPU-së (Time series, njësia *Percent (0-100)*), përdorimi i memories (Gauge, pragu 80) dhe \`up\` (Stat).
4. Importoni pultin e gatshëm: **Dashboards → New → Import**, numri \`1860\`.
5. Eksportojeni pultin tuaj si JSON te \`grafana/dashboards/overview.json\`.`,
    },
    expectedOutput: `{
  "database": "ok",
  "version": "13.4.1"
}
GRAFANA_PASSWORD=...`,
    commonErrors: {
      en: [
        "Keeping the default password `admin`",
        "Using `localhost:9090` as the data source address from inside the Grafana container",
        "Building one dashboard with everything on it",
      ],
      sq: [
        "Mbajtja e fjalëkalimit të parazgjedhur `admin`",
        "Përdorimi i `localhost:9090` si adresë e burimit nga brenda kontejnerit të Grafana-s",
        "Ndërtimi i një pulti të vetëm me gjithçka në të",
      ],
    },
    validationChecklist: {
      en: [
        "Provision a data source from a file",
        "Choose a suitable panel for a question",
        "Export a dashboard to Git",
      ],
      sq: [
        "Vendosni një burim të dhënash nga një skedar",
        "Zgjidhni panelin e përshtatshëm për një pyetje",
        "Eksportoni një pult në Git",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-14-lesson-4",
    moduleId: "mod-14",
    title: { en: "Alertmanager", sq: "Menaxheri i Sinjalizimeve" },
    content: {
      en: `Nobody watches a dashboard all night. **Prometheus** decides when something is wrong, and **Alertmanager** decides who hears about it and how often.

A rule in Prometheus:

\`\`\`yaml
# prometheus/alerts.yml
groups:
  - name: availability
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} is down"
          description: "Check it with: docker compose ps"
\`\`\`

- \`expr\` is a PromQL query. Each result becomes an alert.
- \`for: 1m\` means that the problem must last a minute. The alert is first *pending*, then *firing*. This keeps short hiccups from waking anyone.
- \`labels\` help with routing, and \`annotations\` help the person who reads the message.

Prometheus must know about the rules and about Alertmanager:

\`\`\`yaml
# prometheus/prometheus.yml: add at the end
rule_files:
  - alerts.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
\`\`\`

Alertmanager receives the alerts and does four things:

\`\`\`yaml
# alertmanager/alertmanager.yml
route:
  receiver: team
  group_by: [alertname]
  group_wait: 10s
  group_interval: 5m
  repeat_interval: 4h

receivers:
  - name: team
    # Add slack_configs, email_configs or webhook_configs here.
\`\`\`

- **Grouping**: a hundred servers that fail together make one message, not a hundred.
- **Routing**: critical alerts go to the phone, the others to a chat channel.
- **Silencing**: no messages during planned work.
- **Inhibition**: if the whole network is down, the smaller alerts that follow are held back.

The hard part is not the tool. Too many alerts lead to **alert fatigue**: people stop reading them and miss the important one. Before you add an alert, ask three questions:

1. Does it affect users, or will it soon?
2. Must someone act **now**?
3. Is it clear what to do? If so, link a short guide, called a **runbook**.

If an answer is no, it belongs on a dashboard.`,
      sq: `Askush nuk e shikon një pult gjithë natën. **Prometheus** vendos kur diçka nuk është në rregull, dhe **Alertmanager** vendos kush njoftohet dhe sa shpesh.

Një rregull në Prometheus:

\`\`\`yaml
# prometheus/alerts.yml
groups:
  - name: availability
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.instance }} is down"
          description: "Check it with: docker compose ps"
\`\`\`

- \`expr\` është një kërkesë PromQL. Çdo rezultat bëhet sinjalizim.
- \`for: 1m\` do të thotë se problemi duhet të zgjasë një minutë. Sinjalizimi së pari është *pending*, pastaj *firing*. Kështu luhatjet e shkurtra nuk e zgjojnë askënd.
- \`labels\` ndihmojnë për drejtimin, dhe \`annotations\` e ndihmojnë personin që e lexon mesazhin.

Prometheus duhet t'i njohë rregullat dhe Alertmanager-in:

\`\`\`yaml
# prometheus/prometheus.yml: add at the end
rule_files:
  - alerts.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
\`\`\`

Alertmanager i pranon sinjalizimet dhe bën katër gjëra:

\`\`\`yaml
# alertmanager/alertmanager.yml
route:
  receiver: team
  group_by: [alertname]
  group_wait: 10s
  group_interval: 5m
  repeat_interval: 4h

receivers:
  - name: team
    # Add slack_configs, email_configs or webhook_configs here.
\`\`\`

- **Grupimi**: njëqind serverë që bien bashkë japin një mesazh, jo njëqind.
- **Drejtimi (routing)**: sinjalizimet kritike shkojnë në telefon, të tjerat në një kanal bisede.
- **Heshtja (silencing)**: pa mesazhe gjatë punimeve të planifikuara.
- **Frenimi (inhibition)**: nëse bie gjithë rrjeti, sinjalizimet më të vogla që pasojnë mbahen prapa.

Pjesa e vështirë nuk është mjeti. Tepër sinjalizime sjellin **lodhje nga sinjalizimet (alert fatigue)**: njerëzit nuk i lexojnë më dhe u shpëton ai i rëndësishmi. Para se të shtoni një sinjalizim, bëni tri pyetje:

1. A i prek përdoruesit, ose do t'i prekë së shpejti?
2. A duhet dikush të veprojë **tani**?
3. A është e qartë çfarë duhet bërë? Nëse po, vendosni lidhjen e një udhëzuesi të shkurtër, të quajtur **runbook**.

Nëse një përgjigje është jo, vendi i tij është në një pult.`,
    },
    labGoal: {
      en: "Create an alert, cause a failure and watch the alert arrive.",
      sq: "Krijoni një sinjalizim, shkaktoni një defekt dhe shihni si arrin sinjalizimi.",
    },
    instructions: {
      en: `1. Save \`prometheus/alerts.yml\` and \`alertmanager/alertmanager.yml\` from the lesson, add the second block to \`prometheus/prometheus.yml\`, and add this service to \`compose.yaml\`:

\`\`\`yaml
  alertmanager:
    image: prom/alertmanager:v0.35.1
    ports: ["127.0.0.1:9093:9093"]
    volumes:
      - ./alertmanager:/etc/alertmanager:ro
\`\`\`

2. Start it, check the configuration, and stop Node Exporter to cause a failure:

\`\`\`bash
docker compose up -d
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose restart prometheus
docker compose stop node-exporter
sleep 120
docker compose exec alertmanager amtool alert --alertmanager.url=http://localhost:9093
docker compose start node-exporter
\`\`\`

3. While you wait, open http://localhost:9090/alerts and see the alert go from *pending* to *firing*. Then find it at http://localhost:9093.
4. After Node Exporter starts again, the alert disappears within a few minutes.
5. Write a short runbook for \`InstanceDown\` in the README: what it means, what to check first, whom to call.
6. Push the project without \`.env\` and submit the address. This completes the module, and the bootcamp. Urime!`,
      sq: `1. Ruajini \`prometheus/alerts.yml\` dhe \`alertmanager/alertmanager.yml\` nga mësimi, shtojeni bllokun e dytë te \`prometheus/prometheus.yml\`, dhe shtojeni këtë shërbim te \`compose.yaml\`:

\`\`\`yaml
  alertmanager:
    image: prom/alertmanager:v0.35.1
    ports: ["127.0.0.1:9093:9093"]
    volumes:
      - ./alertmanager:/etc/alertmanager:ro
\`\`\`

2. Niseni, kontrolloni konfigurimin dhe ndaleni Node Exporter për të shkaktuar një defekt:

\`\`\`bash
docker compose up -d
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose restart prometheus
docker compose stop node-exporter
sleep 120
docker compose exec alertmanager amtool alert --alertmanager.url=http://localhost:9093
docker compose start node-exporter
\`\`\`

3. Ndërsa prisni, hapni http://localhost:9090/alerts dhe shihni sinjalizimin të kalojë nga *pending* në *firing*. Pastaj gjejeni te http://localhost:9093.
4. Pasi Node Exporter të niset sërish, sinjalizimi zhduket brenda disa minutash.
5. Shkruani në README një runbook të shkurtër për \`InstanceDown\`: çfarë do të thotë, çfarë kontrollohet së pari, kë duhet thirrur.
6. Dërgojeni projektin pa \`.env\` dhe dorëzoni adresën. Me këtë përfundon moduli dhe bootcamp-i. Urime!`,
    },
    expectedOutput: `Checking /etc/prometheus/prometheus.yml
  SUCCESS: 1 rule files found
Alertname     Starts At                Summary                     State
InstanceDown  2026-03-03 10:02:15 UTC  node-exporter:9100 is down  active`,
    commonErrors: {
      en: [
        "Alerting on high CPU when users notice nothing",
        "Leaving out `for`, so every short problem sends a message",
        "Having no one responsible for the alerts that arrive",
      ],
      sq: [
        "Sinjalizimi për CPU të lartë kur përdoruesit nuk vërejnë asgjë",
        "Lënia jashtë e `for`, kështu që çdo problem i shkurtër dërgon mesazh",
        "Mungesa e një personi përgjegjës për sinjalizimet që vijnë",
      ],
    },
    validationChecklist: {
      en: [
        "Explain pending and firing",
        "Say what Alertmanager adds to Prometheus",
        "Submit a monitoring project with an alert and a runbook",
      ],
      sq: [
        "Shpjegoni pending dhe firing",
        "Tregoni çfarë i shton Alertmanager Prometheus-it",
        "Dorëzoni një projekt monitorimi me sinjalizim dhe runbook",
      ],
    },
    version: "1.0.0",
  },
];
