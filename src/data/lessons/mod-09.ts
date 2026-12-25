import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-9-lesson-1",
    moduleId: "mod-9",
    title: { en: "Azure Resource Manager (ARM)", sq: "Menaxheri i Burimeve Azure (ARM)" },
    content: {
      en: `Every action in Azure, from the portal, the command line or a pipeline, goes through one service: **Azure Resource Manager (ARM)**. It checks your rights and then creates, changes or deletes resources.

Azure organises everything in levels:

1. **Management group**: groups subscriptions in large companies.
2. **Subscription**: the unit for billing and limits.
3. **Resource group**: a folder for resources that live and die together.
4. **Resource**: a VM, a database, a storage account.

Permissions and policies set on a higher level apply to everything below it. Deleting a resource group deletes everything in it, which makes cleaning up after a lab easy and a mistake in production very expensive.

Instead of clicking, describe what you want in a file. ARM reads JSON **ARM templates**, but these are long and hard to write. **Bicep** is Microsoft's shorter language that is translated to the same JSON:

\`\`\`bicep
// main.bicep
@description('Region for all resources')
param location string = resourceGroup().location

@allowed(['dev', 'prod'])
param environment string = 'dev'

resource storage 'Microsoft.Storage/storageAccounts@2024-01-01' = {
  name: 'shqipops\${uniqueString(resourceGroup().id)}'
  location: location
  sku: { name: environment == 'prod' ? 'Standard_ZRS' : 'Standard_LRS' }
  kind: 'StorageV2'
  tags: { project: 'shqipops', environment: environment }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output storageName string = storage.name
\`\`\`

This is **declarative**: you describe the result and Azure works out the steps. Running it twice changes nothing the second time, which is called **idempotent**.

Always run \`what-if\` first. It shows what would be created, changed or deleted without doing it.

By default a deployment is *incremental*, so resources that are missing from the file stay untouched.

You can use the free **Cloud Shell** in the portal, where \`az\` and Bicep are already installed.`,
      sq: `Çdo veprim në Azure, nga portali, linja e komandës ose një pipeline, kalon nëpër një shërbim: **Azure Resource Manager (ARM)**. Ai i kontrollon të drejtat tuaja dhe pastaj krijon, ndryshon ose fshin burime.

Azure i organizon të gjitha në nivele:

1. **Management group**: i grupon abonimet në kompani të mëdha.
2. **Abonimi (subscription)**: njësia për faturim dhe kufizime.
3. **Grupi i burimeve (resource group)**: një dosje për burimet që krijohen dhe fshihen bashkë.
4. **Burimi (resource)**: një VM, një bazë të dhënash, një storage account.

Lejet dhe politikat e vendosura në një nivel më të lartë vlejnë për gjithçka poshtë tij. Fshirja e një grupi burimesh fshin gjithçka në të. Kjo e bën të lehtë pastrimin pas një laboratori dhe shumë të shtrenjtë një gabim në prodhim.

Në vend që të klikoni, përshkruajeni atë që doni në një skedar. ARM lexon **shabllone ARM** në JSON, por ato janë të gjata dhe shkruhen vështirë. **Bicep** është gjuha më e shkurtër e Microsoft-it që përkthehet në të njëjtin JSON:

\`\`\`bicep
// main.bicep
@description('Region for all resources')
param location string = resourceGroup().location

@allowed(['dev', 'prod'])
param environment string = 'dev'

resource storage 'Microsoft.Storage/storageAccounts@2024-01-01' = {
  name: 'shqipops\${uniqueString(resourceGroup().id)}'
  location: location
  sku: { name: environment == 'prod' ? 'Standard_ZRS' : 'Standard_LRS' }
  kind: 'StorageV2'
  tags: { project: 'shqipops', environment: environment }
  properties: {
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    supportsHttpsTrafficOnly: true
  }
}

output storageName string = storage.name
\`\`\`

Kjo është **deklarative**: ju përshkruani rezultatin dhe Azure i gjen hapat. Ekzekutimi për herë të dytë nuk ndryshon asgjë, gjë që quhet **idempotencë**.

Ekzekutoni gjithmonë së pari \`what-if\`. Ai tregon çfarë do të krijohej, ndryshohej ose fshihej, pa e bërë.

Si parazgjedhje vendosja është *incremental*, prandaj burimet që mungojnë në skedar mbeten të paprekura.

Mund ta përdorni falas **Cloud Shell** në portal, ku \`az\` dhe Bicep janë tashmë të instaluar.`,
    },
    labGoal: {
      en: "Deploy a storage account from a Bicep file, preview the change first, and clean up.",
      sq: "Vendosni një storage account nga një skedar Bicep, shikojeni ndryshimin paraprakisht dhe pastroni.",
    },
    instructions: {
      en: `1. Create a free Azure account, open **Cloud Shell** at shell.azure.com and choose Bash.
2. Save the Bicep file from the lesson as \`main.bicep\`.
3. Preview and deploy:

\`\`\`bash
az account show --query name -o tsv
az group create --name rg-shqipops-lab --location westeurope
az deployment group what-if -g rg-shqipops-lab -f main.bicep
az deployment group create -g rg-shqipops-lab -f main.bicep \\
  --query properties.outputs.storageName.value -o tsv
az resource list -g rg-shqipops-lab --query '[].[name,type]' -o tsv
\`\`\`

4. Run the \`what-if\` command again. It should report no change to create.
5. Delete the group and everything in it:

\`\`\`bash
az group delete --name rg-shqipops-lab --yes
\`\`\``,
      sq: `1. Krijoni një llogari falas Azure, hapni **Cloud Shell** në shell.azure.com dhe zgjidhni Bash.
2. Ruajeni skedarin Bicep nga mësimi si \`main.bicep\`.
3. Shikojeni paraprakisht dhe vendoseni:

\`\`\`bash
az account show --query name -o tsv
az group create --name rg-shqipops-lab --location westeurope
az deployment group what-if -g rg-shqipops-lab -f main.bicep
az deployment group create -g rg-shqipops-lab -f main.bicep \\
  --query properties.outputs.storageName.value -o tsv
az resource list -g rg-shqipops-lab --query '[].[name,type]' -o tsv
\`\`\`

4. Ekzekutojeni sërish komandën \`what-if\`. Nuk duhet të raportojë asgjë për të krijuar.
5. Fshijeni grupin dhe gjithçka në të:

\`\`\`bash
az group delete --name rg-shqipops-lab --yes
\`\`\``,
    },
    expectedOutput: `Resource changes: 1 to create.
shqipopsk3v9x2m1q7abc
shqipopsk3v9x2m1q7abc   Microsoft.Storage/storageAccounts`,
    commonErrors: {
      en: [
        "Skipping what-if before a change in production",
        "Mixing resources with different lifetimes in one resource group",
        "Storage names with capitals or dashes: only 3 to 24 lowercase letters and digits are allowed",
      ],
      sq: [
        "Kapërcimi i what-if para një ndryshimi në prodhim",
        "Përzierja e burimeve me jetëgjatësi të ndryshme në një grup",
        "Emra storage me shkronja të mëdha ose viza: lejohen vetëm 3 deri 24 shkronja të vogla dhe shifra",
      ],
    },
    validationChecklist: {
      en: [
        "Name the four levels of Azure organisation",
        "Explain declarative and idempotent",
        "Preview, deploy and delete with az",
      ],
      sq: [
        "Përmendni katër nivelet e organizimit në Azure",
        "Shpjegoni deklarative dhe idempotente",
        "Shikoni paraprakisht, vendosni dhe fshini me az",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-9-lesson-2",
    moduleId: "mod-9",
    title: { en: "Azure Active Directory (Entra ID)", sq: "Azure Active Directory (Entra ID)" },
    content: {
      en: `**Microsoft Entra ID** is Microsoft's identity service in the cloud. It was called **Azure Active Directory** until 2023, and many documents and commands still use the old name or \`az ad\`. It is what checks who you are when you sign in to Azure or Microsoft 365.

It answers two different questions, together with Azure:

- **Authentication**: who are you? Entra ID checks the password, MFA or passkey.
- **Authorization**: what may you do? **Azure RBAC** (role-based access control) decides this for Azure resources.

The identities you will meet:

| Identity | For whom |
|---|---|
| User | A person |
| Group | Several people with the same rights |
| Service principal | An application or pipeline |
| Managed identity | A resource in Azure, with credentials that Azure looks after |

**Prefer managed identities.** With them there is no password to store, rotate or leak. An app on a VM asks Azure for a token and uses it to open a database or a key vault. For a GitHub pipeline, use **federated credentials** (OIDC), which also need no stored secret.

A **role assignment** joins three things: *who* (the principal), *what* (the role, such as Reader, Contributor or Owner) and *where* (the scope, such as one resource group).

Good practice: assign roles to groups and not to individual people, choose the smallest scope that works, and require MFA with **Conditional Access**. Do not confuse Entra roles, which manage the directory itself, with Azure roles, which manage resources.`,
      sq: `**Microsoft Entra ID** është shërbimi i identitetit i Microsoft-it në cloud. Deri në vitin 2023 quhej **Azure Active Directory**, dhe shumë dokumente e komanda ende përdorin emrin e vjetër ose \`az ad\`. Ai kontrollon kush jeni kur hyni në Azure ose Microsoft 365.

Bashkë me Azure, u përgjigjet dy pyetjeve të ndryshme:

- **Autentikimi**: kush jeni? Entra ID kontrollon fjalëkalimin, MFA-në ose passkey-n.
- **Autorizimi**: çfarë lejoheni të bëni? Për burimet Azure këtë e vendos **Azure RBAC** (kontrolli i qasjes sipas roleve).

Identitetet që do t'i takoni:

| Identiteti | Për kë |
|---|---|
| User | Një person |
| Group | Disa persona me të njëjtat të drejta |
| Service principal | Një aplikacion ose pipeline |
| Managed identity | Një burim në Azure, me kredenciale për të cilat kujdeset Azure |

**Parapëlqeni managed identities.** Me to nuk ka fjalëkalim për ta ruajtur, ndërruar ose rrjedhur. Një aplikacion në një VM i kërkon Azure-it një token dhe me të hap një bazë të dhënash ose një key vault. Për një pipeline në GitHub përdorni **federated credentials** (OIDC), që gjithashtu nuk kërkojnë sekret të ruajtur.

Një **caktim roli (role assignment)** lidh tri gjëra: *kush* (identiteti), *çfarë* (roli, si Reader, Contributor ose Owner) dhe *ku* (shtrirja, si një grup burimesh).

Praktikë e mirë: jepuani rolet grupeve dhe jo personave, zgjidhni shtrirjen më të vogël që funksionon dhe kërkoni MFA me **Conditional Access**. Mos i ngatërroni rolet Entra, që menaxhojnë vetë direktorinë, me rolet Azure, që menaxhojnë burimet.`,
    },
    labGoal: {
      en: "Create an identity without a password and give it read access to a single resource group.",
      sq: "Krijoni një identitet pa fjalëkalim dhe jepini qasje leximi në një grup të vetëm burimesh.",
    },
    instructions: {
      en: `1. Run this in Cloud Shell. If the role assignment reports that the principal is not found, wait a minute and repeat that command:

\`\`\`bash
az ad signed-in-user show --query '[displayName,id]' -o tsv
az group create --name rg-identity-lab --location westeurope
az identity create -g rg-identity-lab -n id-shqipops-app

PRINCIPAL=$(az identity show -g rg-identity-lab -n id-shqipops-app \\
  --query principalId -o tsv)
SCOPE=$(az group show -n rg-identity-lab --query id -o tsv)

az role assignment create --role Reader --scope "$SCOPE" \\
  --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal
az role assignment list --scope "$SCOPE" \\
  --query '[].[roleDefinitionName,principalType]' -o tsv
\`\`\`

2. Say which part of the command is *who*, which is *what* and which is *where*.
3. In the portal open the resource group, then **Access control (IAM) → Role assignments**, and find your identity.
4. Clean up:

\`\`\`bash
az group delete --name rg-identity-lab --yes
\`\`\``,
      sq: `1. Ekzekutojeni këtë në Cloud Shell. Nëse caktimi i rolit thotë se identiteti nuk u gjet, prisni një minutë dhe përsëriteni atë komandë:

\`\`\`bash
az ad signed-in-user show --query '[displayName,id]' -o tsv
az group create --name rg-identity-lab --location westeurope
az identity create -g rg-identity-lab -n id-shqipops-app

PRINCIPAL=$(az identity show -g rg-identity-lab -n id-shqipops-app \\
  --query principalId -o tsv)
SCOPE=$(az group show -n rg-identity-lab --query id -o tsv)

az role assignment create --role Reader --scope "$SCOPE" \\
  --assignee-object-id "$PRINCIPAL" --assignee-principal-type ServicePrincipal
az role assignment list --scope "$SCOPE" \\
  --query '[].[roleDefinitionName,principalType]' -o tsv
\`\`\`

2. Tregoni cila pjesë e komandës është *kush*, cila *çfarë* dhe cila *ku*.
3. Në portal hapni grupin e burimeve, pastaj **Access control (IAM) → Role assignments**, dhe gjeni identitetin tuaj.
4. Pastroni:

\`\`\`bash
az group delete --name rg-identity-lab --yes
\`\`\``,
    },
    expectedOutput: `Reader   ServicePrincipal`,
    commonErrors: {
      en: [
        "Giving Owner on the subscription when Reader on one group is enough",
        "Creating a client secret when a managed identity would work",
      ],
      sq: [
        "Dhënia e Owner në abonim kur mjafton Reader në një grup",
        "Krijimi i një client secret kur mjafton një managed identity",
      ],
    },
    validationChecklist: {
      en: [
        "Tell authentication and authorization apart",
        "Explain who, what and where in a role assignment",
        "Say why managed identities are safer than passwords",
      ],
      sq: [
        "Dalloni autentikimin nga autorizimi",
        "Shpjegoni kush, çfarë dhe ku në një caktim roli",
        "Tregoni pse managed identities janë më të sigurta se fjalëkalimet",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-9-lesson-3",
    moduleId: "mod-9",
    title: { en: "Azure Kubernetes Service (AKS)", sq: "Shërbimi Azure Kubernetes (AKS)" },
    content: {
      en: `Kubernetes runs containers on many machines. Installing and updating it yourself is a lot of work, so clouds offer it as a service. In Azure it is **Azure Kubernetes Service (AKS)**.

The work is divided like this:

| Azure looks after | You look after |
|---|---|
| The control plane: API server, scheduler, database | Your applications and their configuration |
| Replacing broken nodes, if auto-repair can do it | Choosing versions and update times |
| Integration with networks, disks and Entra ID | Permissions, network rules, cost |

You create the cluster, the CLI saves the connection details, and from then on you use normal \`kubectl\`:

\`\`\`bash
az group create --name rg-aks-lab --location westeurope
az aks create -g rg-aks-lab -n aks-shqipops \\
  --tier free --node-count 1 --generate-ssh-keys
az aks get-credentials -g rg-aks-lab -n aks-shqipops
kubectl get nodes
\`\`\`

Do not worry if the Kubernetes terms are new. A **node** is a machine in the cluster, a **deployment** keeps copies of your app running, and a **service** gives them one stable address. The next module explains them fully.

What is specific to Azure:

- A service of type \`LoadBalancer\` creates a real Azure load balancer with a public address, which is charged.
- **Node pools** group machines of one size. You can have one for normal work and one with GPUs.
- The **cluster autoscaler** adds and removes nodes as needed.
- **AKS Automatic** is a variant where Azure also manages the nodes and scaling, with secure defaults.

The free tier covers only the control plane. **You pay for the nodes for as long as the cluster exists**, so delete it on the same day.`,
      sq: `Kubernetes i ekzekuton kontejnerët në shumë makina. Instalimi dhe përditësimi i tij me dorë është punë e madhe, prandaj cloud-et e ofrojnë si shërbim. Në Azure ky është **Azure Kubernetes Service (AKS)**.

Puna ndahet kështu:

| Azure kujdeset për | Ju kujdeseni për |
|---|---|
| Control plane-in: API server, scheduler, bazën e të dhënave | Aplikacionet tuaja dhe konfigurimin e tyre |
| Zëvendësimin e nyjave të prishura, kur auto-repair mundet | Zgjedhjen e versioneve dhe kohës së përditësimit |
| Integrimin me rrjetet, disqet dhe Entra ID | Lejet, rregullat e rrjetit, koston |

Ju e krijoni klasterin, CLI i ruan të dhënat e lidhjes, dhe prej atij çasti përdorni \`kubectl\` normal:

\`\`\`bash
az group create --name rg-aks-lab --location westeurope
az aks create -g rg-aks-lab -n aks-shqipops \\
  --tier free --node-count 1 --generate-ssh-keys
az aks get-credentials -g rg-aks-lab -n aks-shqipops
kubectl get nodes
\`\`\`

Mos u shqetësoni nëse termat e Kubernetes janë të rinj. Një **nyjë (node)** është një makinë në klaster, një **deployment** i mban kopjet e aplikacionit në punë, dhe një **service** u jep atyre një adresë të qëndrueshme. Moduli i ardhshëm i shpjegon plotësisht.

Çfarë është e veçantë për Azure:

- Një service i tipit \`LoadBalancer\` krijon një load balancer të vërtetë Azure me adresë publike, i cili paguhet.
- **Node pools** i grupojnë makinat e një madhësie. Mund të keni një për punë normale dhe një me GPU.
- **Cluster autoscaler** shton dhe heq nyja sipas nevojës.
- **AKS Automatic** është një variant ku Azure i menaxhon edhe nyjat dhe shkallëzimin, me cilësime të sigurta.

Niveli falas mbulon vetëm control plane-in. **Nyjat i paguani për sa kohë ekziston klasteri**, prandaj fshijeni po atë ditë.`,
    },
    labGoal: {
      en: "Create a small AKS cluster, publish a web app and delete the cluster the same day.",
      sq: "Krijoni një klaster të vogël AKS, publikoni një aplikacion web dhe fshijeni klasterin po atë ditë.",
    },
    instructions: {
      en: `1. This lab uses paid resources, which your free Azure credit covers. If you prefer not to, read it now and do the same exercise at no cost in module 10.
2. Create the cluster in Cloud Shell. It takes 5 to 10 minutes. If Azure says that the VM size is not available, choose another region, or one of the sizes named in the message with \`--node-vm-size\`:

\`\`\`bash
az group create --name rg-aks-lab --location westeurope
az aks create -g rg-aks-lab -n aks-shqipops \\
  --tier free --node-count 1 --generate-ssh-keys
az aks get-credentials -g rg-aks-lab -n aks-shqipops
kubectl get nodes
\`\`\`

3. Publish an app. The address appears after about a minute:

\`\`\`bash
kubectl create deployment web --image=nginx:1.29-alpine --replicas=2
kubectl expose deployment web --port=80 --type=LoadBalancer
kubectl rollout status deployment/web
kubectl get service web --watch      # stop with Ctrl+C when EXTERNAL-IP appears
curl http://<EXTERNAL-IP>
\`\`\`

4. Delete everything, and check that no lab group is left:

\`\`\`bash
az group delete --name rg-aks-lab --yes
az group list --query '[].name' -o tsv
\`\`\`

5. Add your \`main.bicep\` from the first lesson and notes from this one to your repository, and submit the address. This completes the module.`,
      sq: `1. Ky laborator përdor burime me pagesë, të cilat i mbulon krediti juaj falas në Azure. Nëse nuk doni, lexojeni tani dhe bëjeni të njëjtin ushtrim pa kosto në modulin 10.
2. Krijoni klasterin në Cloud Shell. Zgjat 5 deri në 10 minuta. Nëse Azure thotë se madhësia e VM-së nuk është në dispozicion, zgjidhni një rajon tjetër, ose një nga madhësitë që përmend mesazhi me \`--node-vm-size\`:

\`\`\`bash
az group create --name rg-aks-lab --location westeurope
az aks create -g rg-aks-lab -n aks-shqipops \\
  --tier free --node-count 1 --generate-ssh-keys
az aks get-credentials -g rg-aks-lab -n aks-shqipops
kubectl get nodes
\`\`\`

3. Publikoni një aplikacion. Adresa shfaqet pas rreth një minute:

\`\`\`bash
kubectl create deployment web --image=nginx:1.29-alpine --replicas=2
kubectl expose deployment web --port=80 --type=LoadBalancer
kubectl rollout status deployment/web
kubectl get service web --watch      # stop with Ctrl+C when EXTERNAL-IP appears
curl http://<EXTERNAL-IP>
\`\`\`

4. Fshini gjithçka dhe kontrolloni që nuk ka mbetur asnjë grup laboratori:

\`\`\`bash
az group delete --name rg-aks-lab --yes
az group list --query '[].name' -o tsv
\`\`\`

5. Shtojeni \`main.bicep\` nga mësimi i parë dhe shënimet nga ky mësim në repozitorin tuaj, dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `NAME                                STATUS   ROLES    AGE
aks-nodepool1-31718369-vmss000000   Ready    <none>   2m
NAME   TYPE           CLUSTER-IP    EXTERNAL-IP    PORT(S)
web    LoadBalancer   10.0.37.120   20.103.12.45   80:31234/TCP`,
    commonErrors: {
      en: [
        "Leaving the cluster running overnight",
        "Thinking that a managed service also secures your applications",
      ],
      sq: [
        "Lënia e klasterit në punë gjatë natës",
        "Mendimi se një shërbim i menaxhuar i siguron edhe aplikacionet tuaja",
      ],
    },
    validationChecklist: {
      en: [
        "Say what Azure manages and what you manage",
        "Connect kubectl to a cluster",
        "Delete the resource group and confirm it is gone",
      ],
      sq: [
        "Tregoni çfarë menaxhon Azure dhe çfarë ju",
        "Lidhni kubectl me një klaster",
        "Fshini grupin e burimeve dhe konfirmoni që nuk ekziston më",
      ],
    },
    version: "1.0.0",
  },
];
