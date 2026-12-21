export const JEONGHYEON_SCHOOL_INFO = {
  schoolName: "정현고등학교",
  homepage: "https://jeonghyeon-h.goehs.kr/",
  admissionYear: 2027,
  title: "2027학년도 입학생 교육과정 편제표",
  curriculumRevision: "2022 개정 교육과정 (고교학점제 전면 적용)",
  originalImagePath: "/images/jeonghyeon-2027-curriculum.jpg",
  summaryCredits: {
    mandatory: 116, // 학교 지정 교과
    elective: 58, // 개별 학생 선택 교과
    subjectTotal: 174, // 교과 총계 (매 학기 29학점 × 6학기)
    creativeActivity: 18, // 창의적 체험활동 (매 학기 3학점 / 48시간 × 6학기 = 288시간)
    graduationTotal: 192, // 졸업 총 이수학점 (매 학기 32학점 × 6학기)
  },
};

export const JEONGHYEON_SEMESTERS = [
  {
    id: "1-1",
    grade: 1,
    semester: 1,
    label: "1학년 1학기",
    mandatoryCredits: 29,
    electiveCredits: 0,
    subjectCredits: 29,
    creativeCredits: 3,
    totalCredits: 32,
    mandatorySubjects: [
      { name: "공통국어1", credits: 4, area: "국어" },
      { name: "공통수학1", credits: 4, area: "수학" },
      { name: "공통영어1", credits: 4, area: "영어" },
      { name: "한국사1", credits: 3, area: "한국사" },
      { name: "통합사회1", credits: 4, area: "사회" },
      { name: "통합과학1", credits: 4, area: "과학" },
      { name: "과학탐구실험1", credits: 1, area: "과학" },
      { name: "체육1", credits: 2, area: "체육" },
      { name: "음악↔미술", credits: 3, area: "예술" },
    ],
    electiveGroups: [],
  },
  {
    id: "1-2",
    grade: 1,
    semester: 2,
    label: "1학년 2학기",
    mandatoryCredits: 29,
    electiveCredits: 0,
    subjectCredits: 29,
    creativeCredits: 3,
    totalCredits: 32,
    mandatorySubjects: [
      { name: "공통국어2", credits: 4, area: "국어" },
      { name: "공통수학2", credits: 4, area: "수학" },
      { name: "공통영어2", credits: 4, area: "영어" },
      { name: "한국사2", credits: 3, area: "한국사" },
      { name: "통합사회2", credits: 4, area: "사회" },
      { name: "통합과학2", credits: 4, area: "과학" },
      { name: "과학탐구실험2", credits: 1, area: "과학" },
      { name: "체육2", credits: 2, area: "체육" },
      { name: "미술↔음악", credits: 3, area: "예술" },
    ],
    electiveGroups: [],
  },
  {
    id: "2-1",
    grade: 2,
    semester: 1,
    label: "2학년 1학기",
    mandatoryCredits: 14,
    electiveCredits: 15,
    subjectCredits: 29,
    creativeCredits: 3,
    totalCredits: 32,
    mandatorySubjects: [
      { name: "문학", credits: 4, area: "국어" },
      { name: "대수", credits: 4, area: "수학" },
      { name: "영어Ⅰ", credits: 4, area: "영어" },
      { name: "스포츠생활1", credits: 2, area: "체육" },
    ],
    electiveGroups: [
      {
        id: "group-1",
        name: "선택과목군1",
        creditsPerSubject: 3,
        pickCount: 3,
        subjects: [
          {
            name: "세계시민과 지리",
            area: "사회",
            fields: ["social", "humanities", "education"],
          },
          {
            name: "정치",
            area: "사회",
            fields: ["social", "education"],
          },
          {
            name: "세계사",
            area: "사회",
            fields: ["humanities", "education", "arts-sports"],
          },
          {
            name: "현대사회와 윤리",
            area: "사회",
            fields: ["humanities", "social", "education", "medicine"],
          },
          {
            name: "사회와 문화",
            area: "사회",
            fields: ["social", "education", "humanities"],
          },
          {
            name: "물리학",
            area: "과학",
            fields: ["engineering", "natural-science"],
          },
          {
            name: "화학",
            area: "과학",
            fields: ["engineering", "natural-science", "medicine"],
          },
          {
            name: "생명과학",
            area: "과학",
            fields: ["natural-science", "medicine", "arts-sports"],
          },
          {
            name: "지구과학",
            area: "과학",
            fields: ["natural-science", "engineering"],
          },
        ],
      },
      {
        id: "group-5",
        name: "선택과목군5",
        creditsPerSubject: 3,
        pickCount: 2,
        subjects: [
          {
            name: "일본어",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "중국어",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "한문",
            area: "한문",
            fields: ["humanities", "education"],
          },
          {
            name: "기술·가정",
            area: "기술·가정",
            fields: ["engineering", "natural-science", "education"],
          },
          {
            name: "정보",
            area: "정보",
            fields: ["engineering", "natural-science", "social"],
          },
        ],
      },
    ],
  },
  {
    id: "2-2",
    grade: 2,
    semester: 2,
    label: "2학년 2학기",
    mandatoryCredits: 14,
    electiveCredits: 15,
    subjectCredits: 29,
    creativeCredits: 3,
    totalCredits: 32,
    mandatorySubjects: [
      { name: "독서와 작문", credits: 4, area: "국어" },
      { name: "미적분Ⅰ", credits: 4, area: "수학" },
      { name: "영어Ⅱ", credits: 4, area: "영어" },
      { name: "스포츠생활2", credits: 2, area: "체육" },
    ],
    electiveGroups: [
      {
        id: "group-2",
        name: "선택과목군2",
        creditsPerSubject: 3,
        pickCount: 3,
        subjects: [
          {
            name: "한국지리탐구",
            area: "사회",
            fields: ["social", "humanities", "education"],
          },
          {
            name: "법과 사회",
            area: "사회",
            fields: ["social", "education"],
          },
          {
            name: "동아시아 역사기행",
            area: "사회",
            fields: ["humanities", "education"],
          },
          {
            name: "윤리와 사상",
            area: "사회",
            fields: ["humanities", "education", "social"],
          },
          {
            name: "경제",
            area: "사회",
            fields: ["social"],
          },
          {
            name: "역학과 에너지",
            area: "과학",
            fields: ["engineering", "natural-science"],
          },
          {
            name: "화학 반응의 세계",
            area: "과학",
            fields: ["engineering", "natural-science", "medicine"],
          },
          {
            name: "세포와 물질대사",
            area: "과학",
            fields: ["natural-science", "medicine"],
          },
          {
            name: "지구시스템과학",
            area: "과학",
            fields: ["natural-science"],
          },
          {
            name: "기하",
            area: "수학",
            fields: ["engineering", "natural-science"],
          },
        ],
      },
      {
        id: "group-6",
        name: "선택과목군6",
        creditsPerSubject: 3,
        pickCount: 2,
        subjects: [
          {
            name: "일본어 회화",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "중국어 회화",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "한문",
            area: "한문",
            fields: ["humanities", "education"],
          },
          {
            name: "기술·가정",
            area: "기술·가정",
            fields: ["engineering", "natural-science"],
          },
          {
            name: "인공지능 기초",
            area: "정보",
            fields: ["engineering", "natural-science", "social"],
          },
        ],
      },
    ],
  },
  {
    id: "3-1",
    grade: 3,
    semester: 1,
    label: "3학년 1학기",
    mandatoryCredits: 15,
    electiveCredits: 14,
    subjectCredits: 29,
    creativeCredits: 3,
    totalCredits: 32,
    mandatorySubjects: [
      { name: "화법과 언어", credits: 4, area: "국어" },
      { name: "확률과 통계", credits: 4, area: "수학" },
      { name: "영어 독해와 작문", credits: 3, area: "영어" },
      { name: "스포츠과학", credits: 1, area: "체육" },
      { name: "생태와 환경", credits: 3, area: "교양/환경" },
    ],
    electiveGroups: [
      {
        id: "group-3",
        name: "선택과목군3",
        creditsPerSubject: 3,
        pickCount: 2,
        subjects: [
          {
            name: "기후변화와 지속가능한 세계",
            area: "사회",
            fields: ["social", "natural-science", "engineering"],
          },
          {
            name: "윤리문제 탐구",
            area: "사회",
            fields: ["humanities", "social", "education", "medicine"],
          },
          {
            name: "사회문제 탐구",
            area: "사회",
            fields: ["social", "humanities", "education"],
          },
          {
            name: "역사로 탐구하는 현대 세계",
            area: "사회",
            fields: ["humanities", "social", "education"],
          },
          {
            name: "전자기와 양자",
            area: "과학",
            fields: ["engineering", "natural-science"],
          },
          {
            name: "물질과 에너지",
            area: "과학",
            fields: ["engineering", "natural-science", "medicine"],
          },
          {
            name: "생물의 유전",
            area: "과학",
            fields: ["natural-science", "medicine"],
          },
          {
            name: "융합과학 탐구",
            area: "과학",
            fields: ["natural-science", "engineering", "medicine"],
          },
        ],
      },
      {
        id: "group-9",
        name: "선택과목군9",
        creditsPerSubject: 2,
        pickCount: 1,
        subjects: [
          {
            name: "음악 연주와 창작",
            area: "예술",
            fields: ["arts-sports", "education"],
          },
          {
            name: "미술과 매체",
            area: "예술",
            fields: ["arts-sports", "education"],
          },
        ],
      },
      {
        id: "group-7",
        name: "선택과목군7",
        creditsPerSubject: 3,
        pickCount: 2,
        subjects: [
          {
            name: "주제 탐구 독서",
            area: "국어",
            fields: ["humanities", "social", "education"],
          },
          {
            name: "심화 영어",
            area: "영어",
            fields: ["humanities", "social", "education"],
          },
          {
            name: "미적분Ⅱ",
            area: "수학",
            fields: ["engineering", "natural-science", "medicine"],
          },
          {
            name: "인공지능 수학",
            area: "수학",
            fields: ["engineering", "natural-science", "social"],
          },
          {
            name: "중국 문화",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "일본 문화",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "언어생활과 한자",
            area: "한문",
            fields: ["humanities", "education"],
          },
          {
            name: "소프트웨어와 생활",
            area: "정보",
            fields: ["engineering", "social"],
          },
          {
            name: "로봇과 공학세계",
            area: "기술·공학",
            fields: ["engineering"],
          },
        ],
      },
    ],
  },
  {
    id: "3-2",
    grade: 3,
    semester: 2,
    label: "3학년 2학기",
    mandatoryCredits: 15,
    electiveCredits: 14,
    subjectCredits: 29,
    creativeCredits: 3,
    totalCredits: 32,
    mandatorySubjects: [
      { name: "문학과 영상", credits: 4, area: "국어" },
      { name: "실용통계", credits: 3, area: "수학" },
      { name: "심화 영어 독해와 작문", credits: 4, area: "영어" },
      { name: "스포츠문화", credits: 1, area: "체육" },
      { name: "인간과 심리", credits: 3, area: "교양/심리" },
    ],
    electiveGroups: [
      {
        id: "group-4",
        name: "선택과목군4",
        creditsPerSubject: 3,
        pickCount: 2,
        subjects: [
          {
            name: "여행지리",
            area: "사회",
            fields: ["social", "humanities"],
          },
          {
            name: "인문학과 윤리",
            area: "사회",
            fields: ["humanities", "education", "medicine"],
          },
          {
            name: "금융과 경제생활",
            area: "사회",
            fields: ["social"],
          },
          {
            name: "문화로 보는 한국사",
            area: "사회",
            fields: ["humanities", "education", "arts-sports"],
          },
          {
            name: "기후변화와 환경생태",
            area: "과학/융합",
            fields: ["natural-science", "engineering", "social"],
          },
          {
            name: "과학의 역사와 문화",
            area: "과학/융합",
            fields: ["natural-science", "humanities", "education"],
          },
          {
            name: "행성우주과학",
            area: "과학",
            fields: ["natural-science", "engineering"],
          },
          {
            name: "융합과학 탐구",
            area: "과학",
            fields: ["natural-science", "engineering", "medicine"],
          },
        ],
      },
      {
        id: "group-10",
        name: "선택과목군10",
        creditsPerSubject: 2,
        pickCount: 1,
        subjects: [
          {
            name: "음악 감상과 비평",
            area: "예술",
            fields: ["arts-sports", "humanities"],
          },
          {
            name: "미술 감상과 비평",
            area: "예술",
            fields: ["arts-sports", "humanities"],
          },
        ],
      },
      {
        id: "group-8",
        name: "선택과목군8",
        creditsPerSubject: 3,
        pickCount: 2,
        subjects: [
          {
            name: "언어생활 탐구",
            area: "국어",
            fields: ["humanities", "education"],
          },
          {
            name: "경제 수학",
            area: "수학",
            fields: ["social"],
          },
          {
            name: "심화 중국어",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "심화 일본어",
            area: "제2외국어",
            fields: ["humanities", "social"],
          },
          {
            name: "한문 고전 읽기",
            area: "한문",
            fields: ["humanities", "education"],
          },
          {
            name: "데이터 과학",
            area: "정보",
            fields: ["engineering", "natural-science", "social"],
          },
          {
            name: "창의 공학 설계",
            area: "기술·공학",
            fields: ["engineering"],
          },
        ],
      },
    ],
  },
];

export const JEONGHYEON_CREATIVE_ACTIVITIES = {
  areas: [
    { name: "자율활동", hoursPerSemester: 16, totalHours: 96 },
    { name: "동아리활동", hoursPerSemester: 16, totalHours: 96 },
    { name: "진로활동", hoursPerSemester: 16, totalHours: 96 },
  ],
  hoursPerSemester: 48,
  creditsPerSemester: 3,
  totalHours: 288,
  totalCredits: 18,
};

export const JEONGHYEON_SELECTION_GUIDES = {
  artRule: {
    title: "필수 이수학점 확보 가이드 (예술)",
    description:
      "선택과목군 5·6·9·10 내에서 예술 과목을 총 2개 선택하여 수강해야 합니다.",
    targetGroupIds: ["group-5", "group-6", "group-9", "group-10"],
    requiredCount: 2,
    note: "1학년 공통 예술(6학점) + 선택과목군 9·10 예술 2과목(4학점) = 필수 10학점 충족",
  },
  coreSubjectRule: {
    title: "국·영·수 총 81학점 제한 준수 가이드",
    description:
      "선택과목군 7·8에서 국·영·수 과목은 3개 이하로 제한됩니다. (2-2 선택과목군2에서 '기하' 수강 시 최대 2개)",
    mandatoryCoreCredits: 70, // 1-1(12) + 1-2(12) + 2-1(12) + 2-2(12) + 3-1(11) + 3-2(11)
    maxTotalCoreCredits: 81,
    geometryGroupId: "group-2",
    geometrySubjectName: "기하",
    geometryCredits: 3,
    targetGroupIds: ["group-7", "group-8"],
    coreAreas: ["국어", "영어", "수학"],
    maxCountWithoutGeometry: 3,
    maxCountWithGeometry: 2,
  },
};

