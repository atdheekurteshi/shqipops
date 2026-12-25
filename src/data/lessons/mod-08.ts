import type { LessonContent } from '../lessonTypes';

export const lessons: LessonContent[] = [
  {
    id: "mod-8-lesson-1",
    moduleId: "mod-8",
    title: { en: "Identity and Access Management (IAM)", sq: "Menaxhimi i Identitetit dhe Qasjes (IAM)" },
    content: {
      en: `**IAM** (Identity and Access Management) decides who may do what in an AWS account. Every request to AWS passes through it.

- A **user** is a permanent identity for a person or an old-style program.
- A **group** collects users so they share permissions.
- A **role** is an identity that is *assumed* for a short time. It has no password, only temporary credentials. Servers, pipelines and people from other systems should use roles.
- A **policy** is a JSON document that lists permissions:

\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::shqipops-reports/*"
    }
  ]
}
\`\`\`

The rules for a decision are simple. Everything is denied by default. An \`Allow\` opens it. An explicit \`Deny\` always wins.

An **ARN** is the full name of a resource. In the policy above, \`/*\` means the objects inside the bucket. The bucket itself, without \`/*\`, is a different resource. Many "access denied" errors come from this detail.

Protect the account on the first day:

1. Turn on MFA for the **root user** and then stop using it.
2. Do not create access keys for root.
3. Use a separate identity for daily work. For a company, that is IAM Identity Center.
4. Create a budget alert under *Billing → Budgets*.

Give each identity only what it needs. Starting from a small policy and adding to it is safer than starting from \`AdministratorAccess\` and planning to reduce it later.`,
      sq: `**IAM** (Menaxhimi i Identitetit dhe Qasjes) vendos kush mund të bëjë çfarë në një llogari AWS. Çdo kërkesë drejt AWS kalon nëpër të.

- Një **përdorues (user)** është një identitet i përhershëm për një person ose një program të stilit të vjetër.
- Një **grup (group)** i mbledh përdoruesit që të ndajnë lejet.
- Një **rol (role)** është një identitet që *merret* për pak kohë. Nuk ka fjalëkalim, vetëm kredenciale të përkohshme. Serverët, pipeline-t dhe njerëzit nga sisteme të tjera duhet të përdorin role.
- Një **politikë (policy)** është një dokument JSON që i rendit lejet:

\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::shqipops-reports/*"
    }
  ]
}
\`\`\`

Rregullat e vendimit janë të thjeshta. Gjithçka është e ndaluar si parazgjedhje. Një \`Allow\` e hap. Një \`Deny\` i shprehur fiton gjithmonë.

**ARN** është emri i plotë i një burimi. Në politikën më lart, \`/*\` do të thotë objektet brenda bucket-it. Vetë bucket-i, pa \`/*\`, është burim tjetër. Shumë gabime "access denied" vijnë nga ky detaj.

Mbrojeni llogarinë që ditën e parë:

1. Aktivizoni MFA për **përdoruesin root** dhe pastaj mos e përdorni më.
2. Mos krijoni çelësa qasjeje për root.
3. Përdorni një identitet të veçantë për punën e përditshme. Për një kompani, ky është IAM Identity Center.
4. Krijoni një sinjalizim buxheti te *Billing → Budgets*.

Jepini çdo identiteti vetëm atë që i duhet. Të nisësh me një politikë të vogël dhe ta zgjerosh është më e sigurt sesa të nisësh me \`AdministratorAccess\` dhe të planifikosh ta zvogëlosh më vonë.`,
    },
    labGoal: {
      en: "Secure your AWS account and test a least-privilege policy without risk.",
      sq: "Siguroni llogarinë tuaj AWS dhe testoni një politikë me privilegj minimal pa rrezik.",
    },
    instructions: {
      en: `1. Create an AWS account and choose the **Free plan**. New accounts get credits and are not charged while on that plan. It ends after 6 months or when the credits are used.
2. Turn on MFA for the root user and create a budget alert.
3. Open **CloudShell** (the terminal icon in the console). It is already signed in, so you need no access keys.
4. Test the policy. Nothing is created:

\`\`\`bash
aws sts get-caller-identity
cat > read-reports.json <<'JSON'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::shqipops-reports/*"
    }
  ]
}
JSON
for action in s3:GetObject s3:DeleteObject; do
  aws iam simulate-custom-policy \\
    --policy-input-list file://read-reports.json \\
    --action-names "$action" \\
    --resource-arns arn:aws:s3:::shqipops-reports/march.csv \\
    --query 'EvaluationResults[0].[EvalActionName,EvalDecision]' --output text
done
\`\`\`

5. Change the action in the policy to \`s3:DeleteObject\`, run the loop again and compare.`,
      sq: `1. Krijoni një llogari AWS dhe zgjidhni **Free plan**. Llogaritë e reja marrin kredite dhe nuk paguajnë sa janë në atë plan. Ai përfundon pas 6 muajsh ose kur harxhohen kreditet.
2. Aktivizoni MFA për përdoruesin root dhe krijoni një sinjalizim buxheti.
3. Hapni **CloudShell** (ikona e terminalit në konzolë). Aty jeni tashmë të kyçur, prandaj nuk ju duhen çelësa.
4. Testojeni politikën. Nuk krijohet asgjë:

\`\`\`bash
aws sts get-caller-identity
cat > read-reports.json <<'JSON'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject"],
      "Resource": "arn:aws:s3:::shqipops-reports/*"
    }
  ]
}
JSON
for action in s3:GetObject s3:DeleteObject; do
  aws iam simulate-custom-policy \\
    --policy-input-list file://read-reports.json \\
    --action-names "$action" \\
    --resource-arns arn:aws:s3:::shqipops-reports/march.csv \\
    --query 'EvaluationResults[0].[EvalActionName,EvalDecision]' --output text
done
\`\`\`

5. Ndryshojeni veprimin në politikë në \`s3:DeleteObject\`, ekzekutojeni sërish ciklin dhe krahasoni.`,
    },
    expectedOutput: `s3:GetObject     allowed
s3:DeleteObject  implicitDeny`,
    commonErrors: {
      en: [
        "Using the root user for daily work",
        "Committing access keys to Git: bots find them within minutes",
        "Using `\"Action\": \"*\"` to make an error disappear",
      ],
      sq: [
        "Përdorimi i përdoruesit root për punën e përditshme",
        "Ruajtja e çelësave të qasjes në Git: robotët i gjejnë brenda minutash",
        "Përdorimi i `\"Action\": \"*\"` për ta zhdukur një gabim",
      ],
    },
    validationChecklist: {
      en: [
        "Explain user, role and policy",
        "Predict whether a policy allows an action",
        "Have MFA and a budget alert on the account",
      ],
      sq: [
        "Shpjegoni përdoruesin, rolin dhe politikën",
        "Parashikoni nëse një politikë e lejon një veprim",
        "Keni MFA dhe sinjalizim buxheti në llogari",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-8-lesson-2",
    moduleId: "mod-8",
    title: { en: "Virtual Private Cloud (VPC)", sq: "Cloud Privat Virtual (VPC)" },
    content: {
      en: `A **VPC** (Virtual Private Cloud) is your own private network inside AWS. You choose the address range and decide what can reach the internet.

\`\`\`text
VPC 10.0.0.0/16
├── public subnet  10.0.1.0/24   route 0.0.0.0/0 -> internet gateway
│     load balancer
└── private subnet 10.0.2.0/24   no route from the internet
      application, database
\`\`\`

The parts:

- **Subnet**: a slice of the VPC in one availability zone. For high availability, create subnets in at least two zones.
- **Internet gateway**: connects the VPC to the internet.
- **Route table**: says where traffic goes. A subnet is **public** only because its route table points \`0.0.0.0/0\` to an internet gateway.
- **NAT gateway**: lets private servers reach out, for example for updates, while nobody can start a connection to them. It is charged by the hour even when idle, so do not create one just to practise.

There are two layers of firewall:

| | Security group | Network ACL |
|---|---|---|
| Protects | A resource, such as a server | A whole subnet |
| Remembers connections | Yes, the reply passes by itself | No, both directions need a rule |
| Rules | Allow only | Allow and deny |

Security groups do most of the work. A strong pattern is to refer to another group instead of an address: the database accepts port 5432 only **from the application's security group**. It keeps working when servers and addresses change.

Put in public subnets only what must be public, normally the load balancer. Everything else belongs in private subnets.`,
      sq: `Një **VPC** (Cloud Privat Virtual) është rrjeti juaj privat brenda AWS. Ju zgjidhni intervalin e adresave dhe vendosni çfarë e arrin internetin.

\`\`\`text
VPC 10.0.0.0/16
├── public subnet  10.0.1.0/24   route 0.0.0.0/0 -> internet gateway
│     load balancer
└── private subnet 10.0.2.0/24   no route from the internet
      application, database
\`\`\`

Pjesët:

- **Subnet**: një pjesë e VPC-së në një zonë disponueshmërie. Për disponueshmëri të lartë, krijoni subnet-e në të paktën dy zona.
- **Internet gateway**: e lidh VPC-në me internetin.
- **Tabela e rrugëve (route table)**: tregon ku shkon trafiku. Një subnet është **publik** vetëm sepse tabela e tij e drejton \`0.0.0.0/0\` te një internet gateway.
- **NAT gateway**: u lejon serverëve privatë të dalin jashtë, për shembull për përditësime, ndërsa askush nuk mund të nisë lidhje drejt tyre. Paguhet me orë edhe kur nuk përdoret, prandaj mos e krijoni vetëm për praktikë.

Ka dy shtresa firewall-i:

| | Security group | Network ACL |
|---|---|---|
| Mbron | Një burim, si një server | Një subnet të tërë |
| I mban mend lidhjet | Po, përgjigjja kalon vetë | Jo, të dy drejtimet duan rregull |
| Rregullat | Vetëm lejim | Lejim dhe ndalim |

Security group-et e bëjnë shumicën e punës. Një model i fortë është t'i referoheni një grupi tjetër në vend të një adrese: baza e të dhënave e pranon portin 5432 vetëm **nga security group-i i aplikacionit**. Kjo vazhdon të funksionojë edhe kur ndryshojnë serverët dhe adresat.

Në subnet-et publike vendosni vetëm atë që duhet të jetë publike, zakonisht load balancer-in. Gjithçka tjetër shkon në subnet-e private.`,
    },
    labGoal: {
      en: "Build a VPC with a public and a private subnet, then remove it completely.",
      sq: "Ndërtoni një VPC me një subnet publik dhe një privat, pastaj hiqeni plotësisht.",
    },
    instructions: {
      en: `1. Run this in CloudShell. These parts of a VPC are free of charge:

\`\`\`bash
VPC=$(aws ec2 create-vpc --cidr-block 10.0.0.0/16 \\
  --query Vpc.VpcId --output text)
PUB=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.0.1.0/24 \\
  --query Subnet.SubnetId --output text)
PRIV=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.0.2.0/24 \\
  --query Subnet.SubnetId --output text)

IGW=$(aws ec2 create-internet-gateway \\
  --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"

RT=$(aws ec2 create-route-table --vpc-id "$VPC" \\
  --query RouteTable.RouteTableId --output text)
aws ec2 create-route --route-table-id "$RT" \\
  --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW"
ASSOC=$(aws ec2 associate-route-table --route-table-id "$RT" --subnet-id "$PUB" \\
  --query AssociationId --output text)

aws ec2 describe-subnets --filters Name=vpc-id,Values="$VPC" \\
  --query 'Subnets[].[SubnetId,CidrBlock]' --output table
\`\`\`

2. Which subnet is public, and which line of the script made it public?
3. Open the VPC in the console and look at its **Resource map**.
4. Delete everything, in this order. AWS refuses to delete something that is still in use:

\`\`\`bash
aws ec2 disassociate-route-table --association-id "$ASSOC"
aws ec2 delete-route-table --route-table-id "$RT"
aws ec2 detach-internet-gateway --internet-gateway-id "$IGW" --vpc-id "$VPC"
aws ec2 delete-internet-gateway --internet-gateway-id "$IGW"
aws ec2 delete-subnet --subnet-id "$PUB"
aws ec2 delete-subnet --subnet-id "$PRIV"
aws ec2 delete-vpc --vpc-id "$VPC"
\`\`\``,
      sq: `1. Ekzekutojeni këtë në CloudShell. Këto pjesë të VPC-së janë falas:

\`\`\`bash
VPC=$(aws ec2 create-vpc --cidr-block 10.0.0.0/16 \\
  --query Vpc.VpcId --output text)
PUB=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.0.1.0/24 \\
  --query Subnet.SubnetId --output text)
PRIV=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.0.2.0/24 \\
  --query Subnet.SubnetId --output text)

IGW=$(aws ec2 create-internet-gateway \\
  --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"

RT=$(aws ec2 create-route-table --vpc-id "$VPC" \\
  --query RouteTable.RouteTableId --output text)
aws ec2 create-route --route-table-id "$RT" \\
  --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW"
ASSOC=$(aws ec2 associate-route-table --route-table-id "$RT" --subnet-id "$PUB" \\
  --query AssociationId --output text)

aws ec2 describe-subnets --filters Name=vpc-id,Values="$VPC" \\
  --query 'Subnets[].[SubnetId,CidrBlock]' --output table
\`\`\`

2. Cili subnet është publik dhe cili rresht i skriptit e bëri publik?
3. Hapeni VPC-në në konzolë dhe shikoni **Resource map**.
4. Fshini gjithçka, në këtë radhë. AWS refuzon të fshijë diçka që është ende në përdorim:

\`\`\`bash
aws ec2 disassociate-route-table --association-id "$ASSOC"
aws ec2 delete-route-table --route-table-id "$RT"
aws ec2 detach-internet-gateway --internet-gateway-id "$IGW" --vpc-id "$VPC"
aws ec2 delete-internet-gateway --internet-gateway-id "$IGW"
aws ec2 delete-subnet --subnet-id "$PUB"
aws ec2 delete-subnet --subnet-id "$PRIV"
aws ec2 delete-vpc --vpc-id "$VPC"
\`\`\``,
    },
    expectedOutput: `-------------------------------------------
|             DescribeSubnets             |
+---------------------------+-------------+
|  subnet-0a1b2c3d4e5f60718 | 10.0.1.0/24 |
|  subnet-0b2c3d4e5f6071829 | 10.0.2.0/24 |
+---------------------------+-------------+`,
    commonErrors: {
      en: [
        "Placing a database in a public subnet",
        "Forgetting the route table, so the \"public\" subnet has no internet",
        "Leaving a NAT gateway running after a test",
      ],
      sq: [
        "Vendosja e bazës së të dhënave në një subnet publik",
        "Harrimi i tabelës së rrugëve, kështu që subnet-i \"publik\" nuk ka internet",
        "Lënia e një NAT gateway në punë pas testit",
      ],
    },
    validationChecklist: {
      en: [
        "Say what makes a subnet public",
        "Compare security groups and network ACLs",
        "Create and fully delete a VPC",
      ],
      sq: [
        "Tregoni çfarë e bën një subnet publik",
        "Krahasoni security groups dhe network ACLs",
        "Krijoni dhe fshini plotësisht një VPC",
      ],
    },
    version: "1.0.0",
  },
  {
    id: "mod-8-lesson-3",
    moduleId: "mod-8",
    title: { en: "Compute (EC2) & Storage (S3)", sq: "Llogaritja (EC2) & Ruajtja (S3)" },
    content: {
      en: `**EC2** gives you virtual servers, called instances. To start one you choose:

- an **AMI**, the image with the operating system,
- an **instance type**, such as \`t3.micro\`, which sets the CPU and memory,
- a subnet and a security group,
- **user data**, a script that runs at the first start.

The disk is an **EBS** volume. A *stopped* instance no longer costs compute time, but you still pay for its disk. A *terminated* one is deleted.

You do not need to open SSH to the world. **Session Manager** opens a shell through AWS, with no port 22 and with a record of who connected.

One server is a single point of failure. In production, an **Auto Scaling group** behind a load balancer keeps several running in different zones and replaces those that fail.

**S3** stores files, called objects, in **buckets**. It has no practical size limit and is designed for very high durability. Typical uses are backups, logs, images, static websites and build artifacts.

What to know about S3:

- Bucket names are unique in the whole world.
- New buckets are private and block public access. Leave it that way. To share one file for a short time, create a **presigned URL**.
- **Versioning** keeps old copies when a file is overwritten or deleted.
- **Lifecycle rules** move old files to cheaper storage or delete them.

An application on EC2 should reach S3 through an **IAM role** attached to the instance, never with access keys saved on the disk.`,
      sq: `**EC2** ju jep serverë virtualë, të quajtur instanca. Për të nisur një zgjidhni:

- një **AMI**, imazhin me sistemin operativ,
- një **tip instance**, si \`t3.micro\`, që përcakton CPU-në dhe memorien,
- një subnet dhe një security group,
- **user data**, një skript që ekzekutohet në nisjen e parë.

Disku është një vëllim **EBS**. Një instancë e *ndalur (stopped)* nuk kushton më kohë llogaritjeje, por diskun e paguani ende. Një instancë *terminated* është e fshirë.

Nuk keni pse ta hapni SSH për gjithë botën. **Session Manager** hap një shell përmes AWS, pa portin 22 dhe me regjistrim se kush u lidh.

Një server i vetëm është pikë e vetme dështimi. Në prodhim, një **Auto Scaling group** pas një load balancer-i mban disa në punë në zona të ndryshme dhe i zëvendëson ata që dështojnë.

**S3** i ruan skedarët, të quajtur objekte, në **bucket-e**. Nuk ka kufi praktik madhësie dhe është projektuar për qëndrueshmëri shumë të lartë. Përdorimet tipike janë kopjet rezervë, log-et, imazhet, faqet statike dhe artefaktet e ndërtimit.

Çfarë duhet ditur për S3:

- Emrat e bucket-eve janë unikë në gjithë botën.
- Bucket-et e reja janë private dhe e bllokojnë qasjen publike. Lërini kështu. Për të ndarë një skedar për pak kohë, krijoni një **presigned URL**.
- **Versionimi** i mban kopjet e vjetra kur një skedar mbishkruhet ose fshihet.
- **Rregullat e ciklit jetësor (lifecycle)** i çojnë skedarët e vjetër në ruajtje më të lirë ose i fshijnë.

Një aplikacion në EC2 duhet ta arrijë S3 përmes një **roli IAM** të lidhur me instancën, kurrë me çelësa të ruajtur në disk.`,
    },
    labGoal: {
      en: "Start a web server on EC2, store a file in S3, and delete both.",
      sq: "Nisni një server web në EC2, ruani një skedar në S3 dhe fshini të dyja.",
    },
    instructions: {
      en: `1. In CloudShell start the server. It uses your default VPC and takes 2 to 4 minutes. The instance uses your credits while it runs:

\`\`\`bash
AMI=$(aws ssm get-parameter --query Parameter.Value --output text \\
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64)
SG=$(aws ec2 create-security-group --group-name shqipops-web \\
  --description "HTTP for the lab" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id "$SG" \\
  --protocol tcp --port 80 --cidr 0.0.0.0/0

cat > setup.sh <<'SH'
#!/bin/bash
dnf install -y nginx
echo "Hello from EC2" > /usr/share/nginx/html/index.html
systemctl enable --now nginx
SH

ID=$(aws ec2 run-instances --image-id "$AMI" --instance-type t3.micro \\
  --security-group-ids "$SG" --user-data file://setup.sh \\
  --metadata-options HttpTokens=required \\
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-status-ok --instance-ids "$ID"
IP=$(aws ec2 describe-instances --instance-ids "$ID" \\
  --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)
curl "http://$IP"
\`\`\`

2. Create a private bucket and share one file for five minutes:

\`\`\`bash
BUCKET="shqipops-lab-$(date +%s)-$RANDOM"
aws s3 mb "s3://$BUCKET"
echo "report v1" > report.txt
aws s3 cp report.txt "s3://$BUCKET/reports/report.txt"
aws s3 ls "s3://$BUCKET" --recursive
aws s3 presign "s3://$BUCKET/reports/report.txt" --expires-in 300
\`\`\`

3. Open the presigned link in your browser. Then remove everything after the \`?\` and try again: S3 answers \`AccessDenied\`.
4. **Delete everything** and check in the console that no instance is running:

\`\`\`bash
aws ec2 terminate-instances --instance-ids "$ID"
aws ec2 wait instance-terminated --instance-ids "$ID"
aws ec2 delete-security-group --group-id "$SG"
aws s3 rb "s3://$BUCKET" --force
\`\`\`

5. Add your commands and a screenshot to your repository, without any account number or key, and submit the address. This completes the module.`,
      sq: `1. Në CloudShell nisni serverin. Ai përdor VPC-në tuaj të parazgjedhur dhe zgjat 2 deri në 4 minuta. Instanca harxhon kreditet tuaja sa është në punë:

\`\`\`bash
AMI=$(aws ssm get-parameter --query Parameter.Value --output text \\
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64)
SG=$(aws ec2 create-security-group --group-name shqipops-web \\
  --description "HTTP for the lab" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id "$SG" \\
  --protocol tcp --port 80 --cidr 0.0.0.0/0

cat > setup.sh <<'SH'
#!/bin/bash
dnf install -y nginx
echo "Hello from EC2" > /usr/share/nginx/html/index.html
systemctl enable --now nginx
SH

ID=$(aws ec2 run-instances --image-id "$AMI" --instance-type t3.micro \\
  --security-group-ids "$SG" --user-data file://setup.sh \\
  --metadata-options HttpTokens=required \\
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-status-ok --instance-ids "$ID"
IP=$(aws ec2 describe-instances --instance-ids "$ID" \\
  --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)
curl "http://$IP"
\`\`\`

2. Krijoni një bucket privat dhe ndani një skedar për pesë minuta:

\`\`\`bash
BUCKET="shqipops-lab-$(date +%s)-$RANDOM"
aws s3 mb "s3://$BUCKET"
echo "report v1" > report.txt
aws s3 cp report.txt "s3://$BUCKET/reports/report.txt"
aws s3 ls "s3://$BUCKET" --recursive
aws s3 presign "s3://$BUCKET/reports/report.txt" --expires-in 300
\`\`\`

3. Hapeni lidhjen presigned në shfletues. Pastaj hiqni gjithçka pas \`?\` dhe provoni sërish: S3 përgjigjet \`AccessDenied\`.
4. **Fshini gjithçka** dhe kontrolloni në konzolë që asnjë instancë nuk është në punë:

\`\`\`bash
aws ec2 terminate-instances --instance-ids "$ID"
aws ec2 wait instance-terminated --instance-ids "$ID"
aws ec2 delete-security-group --group-id "$SG"
aws s3 rb "s3://$BUCKET" --force
\`\`\`

5. Shtojini komandat dhe një pamje ekrani në repozitorin tuaj, pa asnjë numër llogarie ose çelës, dhe dorëzoni adresën. Me këtë përfundon moduli.`,
    },
    expectedOutput: `Hello from EC2
make_bucket: shqipops-lab-1772532000-4821
upload: ./report.txt to s3://shqipops-lab-1772532000-4821/reports/report.txt
2026-03-03 11:20:14         10 reports/report.txt
https://shqipops-lab-1772532000-4821.s3.amazonaws.com/reports/report.txt?X-Amz-...`,
    commonErrors: {
      en: [
        "Forgetting to terminate the instance after the lab",
        "Opening port 22 to `0.0.0.0/0`",
        "Making a bucket public to share a single file",
      ],
      sq: [
        "Harrimi i fshirjes së instancës pas laboratorit",
        "Hapja e portit 22 për `0.0.0.0/0`",
        "Bërja publike e një bucket-i për të ndarë një skedar të vetëm",
      ],
    },
    validationChecklist: {
      en: [
        "Start and terminate an instance from the command line",
        "Share a private object with a presigned URL",
        "Confirm that nothing is left running",
      ],
      sq: [
        "Nisni dhe fshini një instancë nga linja e komandës",
        "Ndani një objekt privat me presigned URL",
        "Konfirmoni që asgjë nuk mbeti në punë",
      ],
    },
    version: "1.0.0",
  },
];
