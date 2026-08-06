export interface LessonContent {
  id: string;
  moduleId: string;
  title: { en: string; sq: string };
  content: { en: string; sq: string };
  labGoal: { en: string; sq: string };
  instructions: { en: string; sq: string };
  expectedOutput: string;
  commonErrors: { en: string[]; sq: string[] };
  validationChecklist: { en: string[]; sq: string[] };
  version: string;
}

export const LESSONS: Record<string, LessonContent> = {
  "mod-1-lesson-1": {
    id: "mod-1-lesson-1",
    moduleId: "mod-1",
    title: { en: "What is DevOps?", sq: "Çfarë është DevOps?" },
    content: { 
      en: "DevOps is a set of practices that combines software development and IT operations...", 
      sq: "DevOps është një grup praktikash që kombinon zhvillimin e softuerit dhe operacionet e TI..." 
    },
    labGoal: { 
      en: "Understand the high-level flow of DevOps.", 
      sq: "Kuptoni rrjedhën e nivelit të lartë të DevOps." 
    },
    instructions: { 
      en: "Explore the DevOps lifecycle by running `shqipops-check devops-flow` in the terminal.", 
      sq: "Eksploroni ciklin jetësor të DevOps duke ekzekutuar `shqipops-check devops-flow` në terminal." 
    },
    expectedOutput: "The DevOps lifecycle consists of: Plan, Code, Build, Test, Release, Deploy, Operate, Monitor.",
    commonErrors: { 
      en: ["Confusion between Agile and DevOps"], 
      sq: ["Konfuzion midis Agile dhe DevOps"] 
    },
    validationChecklist: { 
      en: ["Define DevOps", "Explain CI/CD basics"], 
      sq: ["Përkufizoni DevOps", "Shpjegoni bazat e CI/CD"] 
    },
    version: "1.0.0"
  },
  "mod-2-lesson-1": {
    id: "mod-2-lesson-1",
    moduleId: "mod-2",
    title: { en: "Introduction to Linux OS", sq: "Hyrje në Sistemin Operativ Linux" },
    content: { 
      en: "Linux is an open-source operating system that sits underneath all of the other software on a computer.", 
      sq: "Linux është një sistem operativ me burim të hapur që qëndron nën të gjithë softuerët e tjerë në një kompjuter." 
    },
    labGoal: { 
      en: "Navigate the Linux file system.", 
      sq: "Navigoni në sistemin e skedarëve Linux." 
    },
    instructions: { 
      en: "Run `ls`, `pwd`, and `cd /` to explore the root directory.", 
      sq: "Ekzekutoni `ls`, `pwd`, dhe `cd /` për të eksploruar direktorinë rrënjë." 
    },
    expectedOutput: "/\nbin boot dev etc home lib lib64 media mnt opt proc root run sbin srv sys tmp usr var",
    commonErrors: { 
      en: ["Case sensitivity awareness", "Absolute vs Relative paths"], 
      sq: ["Vetëdija për ndjeshmërinë ndaj madhësisë së shkronjave", "Shtigjet absolute vs relative"] 
    },
    validationChecklist: { 
      en: ["Use pwd", "Use ls", "Navigate to root"], 
      sq: ["Përdorni pwd", "Përdorni ls", "Navigoni në root"] 
    },
    version: "1.0.0"
  }
};
