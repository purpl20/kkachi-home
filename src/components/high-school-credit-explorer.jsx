"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  AtomIcon,
  BookOpenIcon,
  BriefcaseIcon,
  CheckCircle2Icon,
  CompassIcon,
  CpuIcon,
  GlobeIcon,
  GraduationCapIcon,
  HeartIcon,
  HeartPulseIcon,
  LayersIcon,
  LightbulbIcon,
  PaletteIcon,
  RotateCcwIcon,
  SchoolIcon,
  SearchIcon,
  SparklesIcon,
  StarIcon,
  XIcon,
} from "lucide-react";

import {
  ACADEMIC_FIELDS,
  CREDIT_STEPS,
  STUDY_TIPS,
} from "@/data/high-school-credit";
import {
  JEONGHYEON_SCHOOL_INFO,
  JEONGHYEON_SEMESTERS,
} from "@/data/jeonghyeon-curriculum";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const FIELD_ICONS = {
  "book-open": BookOpenIcon,
  globe: GlobeIcon,
  "graduation-cap": GraduationCapIcon,
  cpu: CpuIcon,
  atom: AtomIcon,
  "heart-pulse": HeartPulseIcon,
  palette: PaletteIcon,
};

const STORAGE_KEY = "kkachi-home:hayoon-credit-plan:v1";
const EMPTY_PLAN = { likedFields: [], likedMajors: [], pickedSubjects: [] };

const SUBJECT_ALIAS_MAP = {
  "세계사(미술사/음악사 연계)": { base: "세계사", note: "미술·음악사" },
  "생명과학Ⅰ(스포츠과학 연계)": { base: "생명과학Ⅰ", note: "스포츠과학" },
};

function normalizeSubjectName(name) {
  return SUBJECT_ALIAS_MAP[name]?.base ?? name;
}

const ALL_GENERAL_SUBJECTS = Array.from(
  new Set(
    ACADEMIC_FIELDS.flatMap((field) =>
      field.subjects.general.map(normalizeSubjectName)
    )
  )
);

const ALL_CAREER_SUBJECTS = Array.from(
  new Set(
    ACADEMIC_FIELDS.flatMap((field) =>
      field.subjects.career.map(normalizeSubjectName)
    )
  )
);
const EMPTY_PLAN_RAW = JSON.stringify(EMPTY_PLAN);
const listeners = new Set();

function subscribePlan(callback) {
  listeners.add(callback);
  const onStorage = (e) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getPlanRawSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || EMPTY_PLAN_RAW;
  } catch {
    return EMPTY_PLAN_RAW;
  }
}

function getPlanServerSnapshot() {
  return EMPTY_PLAN_RAW;
}

function savePlan(nextPlan) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlan));
  } catch {
    // Ignore storage write errors (e.g. private mode)
  }
  listeners.forEach((cb) => cb());
}

function parsePlan(raw) {
  try {
    const parsed = JSON.parse(raw);
    return {
      likedFields: Array.isArray(parsed.likedFields) ? parsed.likedFields : [],
      likedMajors: Array.isArray(parsed.likedMajors) ? parsed.likedMajors : [],
      pickedSubjects: Array.isArray(parsed.pickedSubjects)
        ? parsed.pickedSubjects
        : [],
    };
  } catch {
    return EMPTY_PLAN;
  }
}

export function HighSchoolCreditExplorer() {
  const [selectedFieldId, setSelectedFieldId] = React.useState(
    ACADEMIC_FIELDS[0].id
  );
  const [subjectViewMode, setSubjectViewMode] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const planRaw = React.useSyncExternalStore(
    subscribePlan,
    getPlanRawSnapshot,
    getPlanServerSnapshot
  );
  const plan = React.useMemo(() => parsePlan(planRaw), [planRaw]);

  const updatePlan = React.useCallback((updater) => {
    const current = parsePlan(getPlanRawSnapshot());
    const next = typeof updater === "function" ? updater(current) : updater;
    savePlan(next);
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const matchingFields = React.useMemo(() => {
    if (!normalizedQuery) return ACADEMIC_FIELDS;
    return ACADEMIC_FIELDS.filter((field) => {
      const haystacks = [
        field.name,
        field.tagline,
        field.summary,
        ...field.keywords,
        ...field.majors.flatMap((m) => [m.name, m.focus]),
        ...field.subjects.general,
        ...field.subjects.career,
        ...field.careers,
      ];
      return haystacks.some((text) =>
        text.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [normalizedQuery]);

  const activeField = React.useMemo(() => {
    const found = matchingFields.find((f) => f.id === selectedFieldId);
    return found || matchingFields[0] || ACADEMIC_FIELDS[0];
  }, [matchingFields, selectedFieldId]);

  const totalMajorsCount = React.useMemo(
    () => ACADEMIC_FIELDS.reduce((acc, f) => acc + f.majors.length, 0),
    []
  );

  const grade1Semesters = React.useMemo(
    () => JEONGHYEON_SEMESTERS.filter((sem) => sem.grade === 1),
    []
  );

  const toggleFieldLike = (fieldId) => {
    updatePlan((prev) => {
      const exists = prev.likedFields.includes(fieldId);
      return {
        ...prev,
        likedFields: exists
          ? prev.likedFields.filter((id) => id !== fieldId)
          : [...prev.likedFields, fieldId],
      };
    });
  };

  const toggleMajorLike = (fieldId, majorName) => {
    const key = `${fieldId}::${majorName}`;
    updatePlan((prev) => {
      const exists = prev.likedMajors.includes(key);
      const nextFields =
        !exists && !prev.likedFields.includes(fieldId)
          ? [...prev.likedFields, fieldId]
          : prev.likedFields;
      return {
        ...prev,
        likedFields: nextFields,
        likedMajors: exists
          ? prev.likedMajors.filter((item) => item !== key)
          : [...prev.likedMajors, key],
      };
    });
  };

  const toggleSubjectPick = (subjectName) => {
    updatePlan((prev) => {
      const exists = prev.pickedSubjects.includes(subjectName);
      return {
        ...prev,
        pickedSubjects: exists
          ? prev.pickedSubjects.filter((s) => s !== subjectName)
          : [...prev.pickedSubjects, subjectName],
      };
    });
  };

  const resetPlan = () => {
    updatePlan(EMPTY_PLAN);
  };

  // Compute recommended subjects across liked fields (including overlap for 융합!)
  const planSummary = React.useMemo(() => {
    const likedFieldObjs = ACADEMIC_FIELDS.filter((f) =>
      plan.likedFields.includes(f.id)
    );
    const generalCounts = new Map();
    const careerCounts = new Map();

    for (const field of likedFieldObjs) {
      for (const s of field.subjects.general) {
        const base = normalizeSubjectName(s);
        generalCounts.set(base, (generalCounts.get(base) || 0) + 1);
      }
      for (const s of field.subjects.career) {
        const base = normalizeSubjectName(s);
        careerCounts.set(base, (careerCounts.get(base) || 0) + 1);
      }
    }

    const sortByOverlap = (entries) =>
      entries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"));

    return {
      likedFieldObjs,
      general: sortByOverlap(Array.from(generalCounts.entries())),
      career: sortByOverlap(Array.from(careerCounts.entries())),
      isFusion: likedFieldObjs.length >= 2,
    };
  }, [plan.likedFields]);

  const activeFieldSubjectMeta = React.useMemo(() => {
    const generalSet = new Set();
    const generalNotes = new Map();
    for (const raw of activeField.subjects.general) {
      const base = normalizeSubjectName(raw);
      generalSet.add(base);
      if (SUBJECT_ALIAS_MAP[raw]?.note) {
        generalNotes.set(base, SUBJECT_ALIAS_MAP[raw].note);
      }
    }

    const careerSet = new Set();
    const careerNotes = new Map();
    for (const raw of activeField.subjects.career) {
      const base = normalizeSubjectName(raw);
      careerSet.add(base);
      if (SUBJECT_ALIAS_MAP[raw]?.note) {
        careerNotes.set(base, SUBJECT_ALIAS_MAP[raw].note);
      }
    }

    return { generalSet, generalNotes, careerSet, careerNotes };
  }, [activeField]);

  const displayedGeneralSubjects = React.useMemo(
    () =>
      subjectViewMode === "only"
        ? ALL_GENERAL_SUBJECTS.filter((s) =>
            activeFieldSubjectMeta.generalSet.has(s)
          )
        : ALL_GENERAL_SUBJECTS,
    [subjectViewMode, activeFieldSubjectMeta]
  );

  const displayedCareerSubjects = React.useMemo(
    () =>
      subjectViewMode === "only"
        ? ALL_CAREER_SUBJECTS.filter((s) =>
            activeFieldSubjectMeta.careerSet.has(s)
          )
        : ALL_CAREER_SUBJECTS,
    [subjectViewMode, activeFieldSubjectMeta]
  );

  const ActiveIcon = FIELD_ICONS[activeField.icon] ?? BookOpenIcon;
  const isActiveFieldLiked = plan.likedFields.includes(activeField.id);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      {/* 1. Hero + Total 192 Credits Breakdown + Visual 3-Step High School Credit Flow */}
      <section className="rounded-2xl border bg-gradient-to-br from-background via-background to-muted/40 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              <SparklesIcon className="size-3.5 text-amber-500" />
              2027학년도 예비 고1 하윤이 맞춤 가이드 · 정현고 편제표 기준
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              하윤아, 고교학점제가 뭐냐?
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              고등학교 3년 동안{" "}
              <strong className="font-semibold text-foreground">
                총 {JEONGHYEON_SCHOOL_INFO.summaryCredits.graduationTotal}학점
              </strong>
              (교과 {JEONGHYEON_SCHOOL_INFO.summaryCredits.subjectTotal}학점 +
              창의적 체험활동{" "}
              {JEONGHYEON_SCHOOL_INFO.summaryCredits.creativeActivity}학점)을
              채우면 졸업하는 제도예요. 매 학기{" "}
              <strong className="font-semibold text-foreground">32학점</strong>
              씩(1년 64학점) 차곡차곡 쌓아 올라갑니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="rounded-xl border bg-card px-3.5 py-2 text-center">
              <div className="text-muted-foreground">졸업 기준</div>
              <div className="text-base font-bold text-primary">
                총 {JEONGHYEON_SCHOOL_INFO.summaryCredits.graduationTotal}학점
              </div>
            </div>
            <div className="rounded-xl border bg-card px-3.5 py-2 text-center">
              <div className="text-muted-foreground">대학 계열</div>
              <div className="text-base font-bold">
                {ACADEMIC_FIELDS.length}대 계열 · {totalMajorsCount}전공
              </div>
            </div>
            <div className="rounded-xl border bg-card px-3.5 py-2 text-center">
              <div className="text-muted-foreground">내가 찜한 계열</div>
              <div className="text-base font-bold text-primary">
                {plan.likedFields.length}개
              </div>
            </div>
          </div>
        </div>

        {/* Visual 192-Credit Composition Bar */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold">
              한눈에 보는 졸업 필수 192학점 구성 (매 학기 32학점 × 6학기)
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              교과 174학점 (지정 116 + 선택 58) + 창체 18학점
            </span>
          </div>

          {/* Stacked Proportion Bar */}
          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-slate-700 dark:bg-slate-300"
              style={{ width: "60.4%" }}
              title="학교 지정 교과 116학점 (60.4%)"
            />
            <div
              className="h-full bg-indigo-500"
              style={{ width: "30.2%" }}
              title="개별 학생 선택 58학점 (30.2%)"
            />
            <div
              className="h-full bg-emerald-500"
              style={{ width: "9.4%" }}
              title="창의적 체험활동 18학점 (9.4%)"
            />
          </div>

          {/* Legend Breakdown Cards */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border bg-background px-3 py-2">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="size-2.5 rounded-full bg-slate-700 dark:bg-slate-300" />
                학교 지정 교과 (공통·필수)
              </span>
              <strong className="font-bold">
                {JEONGHYEON_SCHOOL_INFO.summaryCredits.mandatory}학점
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-background px-3 py-2">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="size-2.5 rounded-full bg-indigo-500" />
                내가 고르는 선택과목 (2~3학년)
              </span>
              <strong className="font-bold text-indigo-600 dark:text-indigo-400">
                {JEONGHYEON_SCHOOL_INFO.summaryCredits.elective}학점
              </strong>
            </div>
            <div className="flex items-center justify-between rounded-lg border bg-background px-3 py-2">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="size-2.5 rounded-full bg-emerald-500" />
                창의적 체험활동 (자율·동아리·진로)
              </span>
              <strong className="font-bold text-emerald-600 dark:text-emerald-400">
                {JEONGHYEON_SCHOOL_INFO.summaryCredits.creativeActivity}학점
              </strong>
            </div>
          </div>
        </div>

        {/* 3-Step Visual Timeline Linked with Grade-by-Grade Credits */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {CREDIT_STEPS.map((step, index) => (
            <div
              key={step.grade}
              className="relative flex flex-col justify-between rounded-xl border bg-card p-4 space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    STEP {index + 1} · {step.grade}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-foreground">
                    +{step.credits.yearTotal}학점
                  </span>
                </div>

                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    {step.badge}
                  </div>
                  <h2 className="mt-0.5 text-sm font-bold">{step.title}</h2>
                </div>

                {/* Grade Credit Breakdown Pills */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md border bg-background px-2 py-0.5 font-medium">
                    지정 <strong>{step.credits.mandatory}</strong>
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 font-medium ${
                      step.credits.elective > 0
                        ? "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200"
                        : "bg-muted/60 text-muted-foreground"
                    }`}
                  >
                    선택 <strong>{step.credits.elective}</strong>
                  </span>
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                    창체 <strong>{step.credits.creative}</strong>
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

                {/* Step 1 Full Grade 1 Subject Listing */}
                {step.gradeNumber === 1 ? (
                  <div className="rounded-lg border bg-background p-3 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>정현고 1학년 전체 과목 (필수 58학점)</span>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        학기당 29학점
                      </span>
                    </div>
                    {grade1Semesters.map((sem) => (
                      <div key={sem.id} className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-primary">
                          {sem.label} ({sem.mandatoryCredits}학점 + 창체{" "}
                          {sem.creativeCredits}학점)
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {sem.mandatorySubjects.map((subj) => (
                            <span
                              key={subj.name}
                              className="inline-flex items-center gap-1 rounded-md border bg-card px-2 py-0.5 text-[11px]"
                            >
                              <span className="font-medium text-foreground">
                                {subj.name}
                              </span>
                              <span className="text-muted-foreground">
                                {subj.credits}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    <div className="border-t pt-1.5 text-[11px] text-muted-foreground">
                      + 창의적 체험활동 (학기당 3학점): 자율·동아리·진로활동 각
                      16시간
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed bg-muted/20 px-3 py-2 text-[11px] text-muted-foreground">
                    {step.semesterSummary}
                  </div>
                )}
              </div>

              {/* Cumulative Credit Progress Footer */}
              <div className="space-y-1.5 border-t pt-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{step.highlight}</span>
                  {index < CREDIT_STEPS.length - 1 ? (
                    <ArrowRightIcon className="hidden size-3.5 text-muted-foreground lg:block" />
                  ) : (
                    <CheckCircle2Icon className="size-3.5 text-emerald-500" />
                  )}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${
                      step.credits.cumulativePct === 100
                        ? "bg-emerald-500"
                        : "bg-primary"
                    }`}
                    style={{ width: `${step.credits.cumulativePct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Link Banner to 정현고 2027 Curriculum Page */}
      <section className="flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <SchoolIcon className="size-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold">
              정현고등학교 2027학년도 실제 과목 편제표에서 바로 골라볼까요?
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              여기서 찜한 관심 계열({plan.likedFields.length}개)이 정현고 실제
              선택과목군(1~10)에 자동 연동되어 추천 표시됩니다.
            </p>
          </div>
        </div>
        <Button
          nativeButton={false}
          size="sm"
          className="shrink-0"
          render={<Link href="/study/jeonghyeon-credit" />}
        >
          정현고 2027 과목 선택하기
          <ArrowRightIcon className="size-4" />
        </Button>
      </section>

      {/* 2. Search Bar + 7대 계열 Visual Selector */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CompassIcon className="size-5 text-primary" />
            <h2 className="text-lg font-bold tracking-tight">
              대학 7대 학과 계열 탐색
            </h2>
          </div>
          <div className="relative w-full sm:w-80">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="학과, 과목, 진로 검색 (예: 심리, AI, 의예, 미적분)"
              className="pl-9 pr-8 text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <XIcon className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        {matchingFields.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
            &ldquo;{query}&rdquo;에 해당하는 계열·학과·과목이 없습니다. 다른
            키워드로 검색해 보세요.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {matchingFields.map((field) => {
              const Icon = FIELD_ICONS[field.icon] ?? BookOpenIcon;
              const isSelected = field.id === activeField.id;
              const isLiked = plan.likedFields.includes(field.id);

              return (
                <div
                  key={field.id}
                  className={`group relative rounded-xl border p-3 transition-all ${
                    isSelected
                      ? `${field.color.bg} ${field.color.activeRing} ring-2 shadow-xs`
                      : "bg-card hover:bg-muted/40"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedFieldId(field.id)}
                    className="flex w-full flex-col items-start gap-2 text-left cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`inline-flex size-8 items-center justify-center rounded-lg ${field.color.iconBg}`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {field.majors.length}개 전공군
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-bold">{field.name}</div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                        {field.tagline}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFieldLike(field.id)}
                    aria-label={`${field.name} 관심 계열 찜하기`}
                    title="관심 계열 찜하기"
                    className={`mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      isLiked
                        ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
                        : "bg-background/80 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <HeartIcon
                      className={`size-3 ${isLiked ? "fill-current" : ""}`}
                    />
                    {isLiked ? "찜 완료" : "관심 찜"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Selected Field Graphical Detail Board */}
      {matchingFields.length > 0 ? (
        <section
          className={`rounded-2xl border p-5 sm:p-6 space-y-6 ${activeField.color.border} bg-card`}
        >
          {/* Field Header Banner */}
          <div
            className={`rounded-xl border p-4 sm:p-5 ${activeField.color.bg} ${activeField.color.border}`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <div
                  className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl ${activeField.color.iconBg}`}
                >
                  <ActiveIcon className="size-6" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-bold">
                      {activeField.order}. {activeField.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${activeField.color.badge}`}
                    >
                      {activeField.tagline}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {activeField.summary}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeField.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md border bg-background/80 px-2 py-0.5 text-xs font-medium text-muted-foreground"
                      >
                        # {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                type="button"
                variant={isActiveFieldLiked ? "default" : "outline"}
                size="sm"
                onClick={() => toggleFieldLike(activeField.id)}
                className="shrink-0 cursor-pointer"
              >
                <HeartIcon
                  className={`size-4 ${isActiveFieldLiked ? "fill-current" : ""}`}
                />
                {isActiveFieldLiked ? "관심 계열 담김" : "이 계열 찜하기"}
              </Button>
            </div>
          </div>

          {/* Graphical Subject Roadmap: ALL subjects listed, active field highlighted */}
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <LayersIcon className={`size-4 ${activeField.color.accent}`} />
                <h4 className="text-base font-bold">
                  고교학점제 선택과목 전체 맵
                </h4>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${activeField.color.badge}`}
                >
                  {activeField.name} 관련 과목 강조 중
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border bg-muted/40 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setSubjectViewMode("all")}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      subjectViewMode === "all"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    전체 과목 (관련 강조)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubjectViewMode("only")}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                      subjectViewMode === "only"
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    관련 과목만
                  </button>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              전체 선택과목 중{" "}
              <strong className="font-semibold text-foreground">
                {activeField.name}
              </strong>
              에 권장되는 과목이 색깔로 강조됩니다. 다른 계열을 눌러보며 과목
              분포 차이를 비교하고, 원하는 과목을 클릭해 설계 보드에 담아보세요.
            </p>

            <div className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-11">
              {/* 일반선택 전체 */}
              <div className="rounded-xl border bg-background p-4 lg:col-span-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                    <span
                      className={`inline-block size-2 rounded-full ${activeField.color.bar}`}
                    />
                    일반선택 (고2 중심 · 전공 기초)
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    관련{" "}
                    <strong className={activeField.color.accent}>
                      {activeFieldSubjectMeta.generalSet.size}
                    </strong>{" "}
                    / 전체 {ALL_GENERAL_SUBJECTS.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {displayedGeneralSubjects.map((subject) => {
                    const isRelated =
                      activeFieldSubjectMeta.generalSet.has(subject);
                    const note = activeFieldSubjectMeta.generalNotes.get(subject);
                    const picked = plan.pickedSubjects.includes(subject);
                    const matched =
                      normalizedQuery &&
                      subject.toLowerCase().includes(normalizedQuery);
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => toggleSubjectPick(subject)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-all cursor-pointer ${
                          picked
                            ? "border-primary bg-primary font-semibold text-primary-foreground shadow-xs"
                            : isRelated
                              ? `${activeField.color.bg} ${activeField.color.activeRing} font-bold text-foreground ring-1 shadow-xs`
                              : matched
                                ? "border-amber-500 bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-100"
                                : "border-dashed bg-muted/20 font-normal text-muted-foreground opacity-45 hover:opacity-90 hover:border-solid"
                        }`}
                      >
                        <CheckCircle2Icon
                          className={`size-3.5 shrink-0 ${
                            picked
                              ? "opacity-100"
                              : isRelated
                                ? `${activeField.color.accent} opacity-90`
                                : "opacity-30"
                          }`}
                        />
                        <span>{subject}</span>
                        {note && isRelated ? (
                          <span className="text-[10px] opacity-80">
                            ({note})
                          </span>
                        ) : null}
                        {isRelated && !picked ? (
                          <span
                            className={`rounded px-1 text-[10px] font-bold ${activeField.color.badge}`}
                          >
                            추천
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center Visual Flow Arrow */}
              <div className="flex items-center justify-center py-1 lg:col-span-1">
                <div className="flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1.5 text-xs font-semibold text-muted-foreground lg:flex-col lg:px-2 lg:py-3">
                  <span>심화</span>
                  <ArrowRightIcon className="size-4 rotate-90 lg:rotate-0" />
                </div>
              </div>

              {/* 진로선택 전체 */}
              <div className="rounded-xl border bg-background p-4 lg:col-span-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                    <span
                      className={`inline-block size-2 rounded-full ${activeField.color.bar}`}
                    />
                    진로선택 (고2~3 · 전공 심화)
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    관련{" "}
                    <strong className={activeField.color.accent}>
                      {activeFieldSubjectMeta.careerSet.size}
                    </strong>{" "}
                    / 전체 {ALL_CAREER_SUBJECTS.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {displayedCareerSubjects.map((subject) => {
                    const isRelated =
                      activeFieldSubjectMeta.careerSet.has(subject);
                    const note = activeFieldSubjectMeta.careerNotes.get(subject);
                    const picked = plan.pickedSubjects.includes(subject);
                    const matched =
                      normalizedQuery &&
                      subject.toLowerCase().includes(normalizedQuery);
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => toggleSubjectPick(subject)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-all cursor-pointer ${
                          picked
                            ? "border-primary bg-primary font-semibold text-primary-foreground shadow-xs"
                            : isRelated
                              ? `${activeField.color.bg} ${activeField.color.activeRing} font-bold text-foreground ring-1 shadow-xs`
                              : matched
                                ? "border-amber-500 bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-100"
                                : "border-dashed bg-muted/20 font-normal text-muted-foreground opacity-45 hover:opacity-90 hover:border-solid"
                        }`}
                      >
                        <CheckCircle2Icon
                          className={`size-3.5 shrink-0 ${
                            picked
                              ? "opacity-100"
                              : isRelated
                                ? `${activeField.color.accent} opacity-90`
                                : "opacity-30"
                          }`}
                        />
                        <span>{subject}</span>
                        {note && isRelated ? (
                          <span className="text-[10px] opacity-80">
                            ({note})
                          </span>
                        ) : null}
                        {isRelated && !picked ? (
                          <span
                            className={`rounded px-1 text-[10px] font-bold ${activeField.color.badge}`}
                          >
                            추천
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Majors Grid */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GraduationCapIcon
                  className={`size-4 ${activeField.color.accent}`}
                />
                <h4 className="text-base font-bold">
                  주요 세부 전공 ({activeField.majors.length}개 전공군)
                </h4>
              </div>
              <span className="text-xs text-muted-foreground">
                마음에 드는 학과 카드를 눌러 찜해 보세요
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {activeField.majors.map((major) => {
                const key = `${activeField.id}::${major.name}`;
                const liked = plan.likedMajors.includes(key);
                const matched =
                  normalizedQuery &&
                  (major.name.toLowerCase().includes(normalizedQuery) ||
                    major.focus.toLowerCase().includes(normalizedQuery));

                return (
                  <button
                    key={major.name}
                    type="button"
                    onClick={() => toggleMajorLike(activeField.id, major.name)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${
                      liked
                        ? `${activeField.color.bg} ${activeField.color.activeRing} ring-1`
                        : matched
                          ? "border-amber-400 bg-amber-50/50 dark:bg-amber-950/30"
                          : "bg-background hover:border-primary/40 hover:bg-muted/30"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="text-sm font-semibold leading-snug">
                          {major.name}
                        </h5>
                        <StarIcon
                          className={`size-4 shrink-0 ${
                            liked
                              ? "fill-amber-400 text-amber-500"
                              : "text-muted-foreground/40"
                          }`}
                        />
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {major.focus}
                      </p>
                    </div>
                    <div className="mt-3 text-xs font-medium text-muted-foreground">
                      {liked ? "★ 내 관심 전공에 담김" : "+ 클릭해서 관심 찜"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Career Paths */}
          <div className="space-y-2.5 border-t pt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BriefcaseIcon className={`size-4 ${activeField.color.accent}`} />
                <h4 className="text-sm font-bold">
                  졸업 후 주요 진로 ({activeField.careers.length}개 직업)
                </h4>
              </div>
              <span className="text-xs text-muted-foreground">
                상단 검색창에서 관심 직업으로도 찾을 수 있어요
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeField.careers.map((career) => {
                const matched =
                  normalizedQuery &&
                  career.toLowerCase().includes(normalizedQuery);
                return (
                  <span
                    key={career}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      matched
                        ? "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-900/60 dark:text-amber-100"
                        : "bg-background text-foreground"
                    }`}
                  >
                    {career}
                  </span>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Interactive "하윤이 고교학점제 설계 보드" */}
      <section className="rounded-2xl border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <StarIcon className="size-5 fill-amber-400 text-amber-500" />
              <h2 className="text-lg font-bold tracking-tight">
                하윤이 관심 전공 &amp; 추천 과목 설계 보드
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              위에서 관심 계열이나 전공을 찜하면 필요한 선택과목이 자동으로
              정리돼요. 2개 이상 계열을 고르면 융합 추천 과목도 표시됩니다.
            </p>
          </div>
          {plan.likedFields.length > 0 ||
          plan.likedMajors.length > 0 ||
          plan.pickedSubjects.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetPlan}
              className="cursor-pointer"
            >
              <RotateCcwIcon className="size-3.5" />
              선택 초기화
            </Button>
          ) : null}
        </div>

        {planSummary.likedFieldObjs.length === 0 &&
        plan.pickedSubjects.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            아직 찜한 계열이나 과목이 없어요. 위 7대 계열에서{" "}
            <strong className="font-semibold text-foreground">관심 찜</strong>{" "}
            버튼이나{" "}
            <strong className="font-semibold text-foreground">
              세부 전공 카드
            </strong>
            를 눌러 나만의 고교학점제 조합을 만들어 보세요!
          </div>
        ) : (
          <div className="space-y-4">
            {/* Fusion Callout if 2+ fields selected */}
            {planSummary.isFusion ? (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-xs text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-100">
                <strong className="font-semibold">
                  융합 조합 발견 ({planSummary.likedFieldObjs.map((f) => f.shortName).join(" + ")}):
                </strong>{" "}
                2개 이상의 계열을 함께 고르셨네요! 아래에서{" "}
                <span className="font-semibold">★ 공통 추천</span> 표시가 붙은
                과목부터 우선 챙기면 융합형 인재로 강점을 만들 수 있어요.
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Liked Fields & Majors */}
              <div className="rounded-xl border bg-background p-4 space-y-3">
                <h3 className="text-sm font-bold">
                  내가 찜한 계열 · 전공
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {planSummary.likedFieldObjs.map((f) => (
                    <span
                      key={f.id}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${f.color.badge}`}
                    >
                      {f.name}
                      <button
                        type="button"
                        onClick={() => toggleFieldLike(f.id)}
                        aria-label={`${f.name} 제거`}
                        className="opacity-70 hover:opacity-100 cursor-pointer"
                      >
                        <XIcon className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
                {plan.likedMajors.length > 0 ? (
                  <div className="space-y-1.5 border-t pt-2.5">
                    <div className="text-xs font-medium text-muted-foreground">
                      관심 세부 전공 ({plan.likedMajors.length})
                    </div>
                    <ul className="space-y-1 text-xs">
                      {plan.likedMajors.map((key) => {
                        const [fieldId, majorName] = key.split("::");
                        return (
                          <li
                            key={key}
                            className="flex items-center justify-between gap-2 rounded-md bg-muted/50 px-2.5 py-1.5"
                          >
                            <span className="truncate font-medium">
                              {majorName}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                toggleMajorLike(fieldId, majorName)
                              }
                              aria-label={`${majorName} 제거`}
                              className="text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <XIcon className="size-3" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>

              {/* Aggregated Recommended Subjects */}
              <div className="rounded-xl border bg-background p-4 space-y-3">
                <h3 className="text-sm font-bold">
                  계열 기반 자동 추천 과목
                </h3>
                {planSummary.general.length > 0 ? (
                  <div className="space-y-1.5">
                    <div className="text-xs font-medium text-muted-foreground">
                      일반선택 추천
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {planSummary.general.map(([subj, count]) => (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => toggleSubjectPick(subj)}
                          className={`rounded-md border px-2 py-1 text-xs font-medium cursor-pointer ${
                            plan.pickedSubjects.includes(subj)
                              ? "border-primary bg-primary text-primary-foreground"
                              : count >= 2
                                ? "border-amber-400 bg-amber-50 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100"
                                : "bg-card hover:bg-muted/50"
                          }`}
                        >
                          {count >= 2 ? "★ " : ""}
                          {subj}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
                {planSummary.career.length > 0 ? (
                  <div className="space-y-1.5 border-t pt-2.5">
                    <div className="text-xs font-medium text-muted-foreground">
                      진로선택 추천
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {planSummary.career.map(([subj, count]) => (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => toggleSubjectPick(subj)}
                          className={`rounded-md border px-2 py-1 text-xs font-medium cursor-pointer ${
                            plan.pickedSubjects.includes(subj)
                              ? "border-primary bg-primary text-primary-foreground"
                              : count >= 2
                                ? "border-amber-400 bg-amber-50 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100"
                                : "bg-card hover:bg-muted/50"
                          }`}
                        >
                          {count >= 2 ? "★ " : ""}
                          {subj}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Picked Subjects Basket */}
              <div className="rounded-xl border bg-background p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">내가 직접 담은 선택과목</h3>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                    {plan.pickedSubjects.length}과목
                  </span>
                </div>
                {plan.pickedSubjects.length === 0 ? (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    과목 칩을 클릭하면 여기에 내 예상 수강 과목으로 저장돼요.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {plan.pickedSubjects.map((subj) => (
                      <span
                        key={subj}
                        className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                      >
                        {subj}
                        <button
                          type="button"
                          onClick={() => toggleSubjectPick(subj)}
                          aria-label={`${subj} 제거`}
                          className="opacity-80 hover:opacity-100 cursor-pointer"
                        >
                          <XIcon className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. 3 Core Study Tips from Drive Doc */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <LightbulbIcon className="size-5 text-amber-500" />
          <h2 className="text-lg font-bold tracking-tight">
            고교학점제 학업 설계 핵심 팁 3가지
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {STUDY_TIPS.map((tip) => (
            <div
              key={tip.number}
              className="rounded-xl border bg-card p-4 space-y-2"
            >
              <div className="flex items-center gap-2">
                <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                  {tip.number}
                </span>
                <h3 className="text-sm font-bold">{tip.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {tip.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
