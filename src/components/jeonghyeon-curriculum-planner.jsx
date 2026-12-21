"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CheckCircle2Icon,
  ExternalLinkIcon,
  ImageIcon,
  InfoIcon,
  PaletteIcon,
  RotateCcwIcon,
  SchoolIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";

import {
  JEONGHYEON_CREATIVE_ACTIVITIES,
  JEONGHYEON_SCHOOL_INFO,
  JEONGHYEON_SELECTION_GUIDES,
  JEONGHYEON_SEMESTERS,
} from "@/data/jeonghyeon-curriculum";
import { ACADEMIC_FIELDS } from "@/data/high-school-credit";
import { Button } from "@/components/ui/button";

const PICKS_STORAGE_KEY = "kkachi-home:jeonghyeon-2027-picks:v1";
const PLAN_STORAGE_KEY = "kkachi-home:hayoon-credit-plan:v1";

const EMPTY_PICKS = {};
const EMPTY_PICKS_RAW = JSON.stringify(EMPTY_PICKS);
const EMPTY_PLAN_RAW = JSON.stringify({ likedFields: [] });
const picksListeners = new Set();
const planListeners = new Set();

function subscribePicks(callback) {
  picksListeners.add(callback);
  const onStorage = (e) => {
    if (e.key === PICKS_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    picksListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getPicksRawSnapshot() {
  try {
    return window.localStorage.getItem(PICKS_STORAGE_KEY) || EMPTY_PICKS_RAW;
  } catch {
    return EMPTY_PICKS_RAW;
  }
}

function savePicks(nextPicks) {
  try {
    window.localStorage.setItem(PICKS_STORAGE_KEY, JSON.stringify(nextPicks));
  } catch {
    // Ignore storage errors
  }
  picksListeners.forEach((cb) => cb());
}

function parsePicks(raw) {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : EMPTY_PICKS;
  } catch {
    return EMPTY_PICKS;
  }
}

function subscribePlan(callback) {
  planListeners.add(callback);
  const onStorage = (e) => {
    if (e.key === PLAN_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    planListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getPlanRawSnapshot() {
  try {
    return window.localStorage.getItem(PLAN_STORAGE_KEY) || EMPTY_PLAN_RAW;
  } catch {
    return EMPTY_PLAN_RAW;
  }
}

function parseLikedFields(raw) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.likedFields) ? parsed.likedFields : [];
  } catch {
    return [];
  }
}

const CORE_AREAS = new Set(JEONGHYEON_SELECTION_GUIDES.coreSubjectRule.coreAreas);

function getAreaTag(area) {
  if (area === "국어") return { label: "국", cls: "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200" };
  if (area === "영어") return { label: "영", cls: "bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200" };
  if (area === "수학") return { label: "수", cls: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200" };
  if (area === "예술") return { label: "예술", cls: "bg-pink-100 text-pink-800 dark:bg-pink-900/60 dark:text-pink-200" };
  return null;
}

export function JeonghyeonCurriculumPlanner() {
  const [gradeFilter, setGradeFilter] = React.useState("all");
  const [highlightFieldId, setHighlightFieldId] = React.useState("liked");
  const [showOriginalImage, setShowOriginalImage] = React.useState(false);

  const picksRaw = React.useSyncExternalStore(
    subscribePicks,
    getPicksRawSnapshot,
    () => EMPTY_PICKS_RAW
  );
  const picks = React.useMemo(() => parsePicks(picksRaw), [picksRaw]);

  const planRaw = React.useSyncExternalStore(
    subscribePlan,
    getPlanRawSnapshot,
    () => EMPTY_PLAN_RAW
  );
  const likedFields = React.useMemo(() => parseLikedFields(planRaw), [planRaw]);

  const activeHighlightFieldIds = React.useMemo(() => {
    if (highlightFieldId === "none") return [];
    if (highlightFieldId === "liked") return likedFields;
    return [highlightFieldId];
  }, [highlightFieldId, likedFields]);

  const toggleGroupSubject = (groupId, subjectName, pickCount) => {
    const current = parsePicks(getPicksRawSnapshot());
    const list = Array.isArray(current[groupId]) ? current[groupId] : [];
    const exists = list.includes(subjectName);

    let nextList;
    if (exists) {
      nextList = list.filter((item) => item !== subjectName);
    } else if (list.length < pickCount) {
      nextList = [...list, subjectName];
    } else {
      nextList = [...list.slice(1), subjectName];
    }

    savePicks({ ...current, [groupId]: nextList });
  };

  const resetPicks = () => {
    savePicks(EMPTY_PICKS);
  };

  // Compute picked credits + live validation for the 2 official 정현고 rules
  const stats = React.useMemo(() => {
    let pickedCredits = 0;
    let totalPickedSubjects = 0;
    let totalRequiredSubjects = 0;

    let artCountInTargetGroups = 0;
    const pickedArtNames = [];

    let hasGeometry = false;
    let coreCountIn78 = 0;
    const pickedCoreIn78Names = [];

    const { artRule, coreSubjectRule } = JEONGHYEON_SELECTION_GUIDES;

    for (const sem of JEONGHYEON_SEMESTERS) {
      for (const group of sem.electiveGroups) {
        totalRequiredSubjects += group.pickCount;
        const chosen = Array.isArray(picks[group.id]) ? picks[group.id] : [];
        totalPickedSubjects += chosen.length;
        pickedCredits += chosen.length * group.creditsPerSubject;

        for (const subjectName of chosen) {
          const subjectMeta = group.subjects.find(
            (s) => s.name === subjectName
          );

          // Rule 1: 예술 과목 in 선택과목군 5, 6, 9, 10
          if (
            artRule.targetGroupIds.includes(group.id) &&
            subjectMeta?.area === "예술"
          ) {
            artCountInTargetGroups += 1;
            pickedArtNames.push(subjectName);
          }

          // Rule 2a: 기하 in 선택과목군 2
          if (
            group.id === coreSubjectRule.geometryGroupId &&
            subjectName === coreSubjectRule.geometrySubjectName
          ) {
            hasGeometry = true;
          }

          // Rule 2b: 국·영·수 in 선택과목군 7, 8
          if (
            coreSubjectRule.targetGroupIds.includes(group.id) &&
            subjectMeta &&
            CORE_AREAS.has(subjectMeta.area)
          ) {
            coreCountIn78 += 1;
            pickedCoreIn78Names.push(subjectName);
          }
        }
      }
    }

    const totalCredits =
      JEONGHYEON_SCHOOL_INFO.summaryCredits.mandatory +
      pickedCredits +
      JEONGHYEON_SCHOOL_INFO.summaryCredits.creativeActivity;

    const maxCoreCountIn78 = hasGeometry
      ? coreSubjectRule.maxCountWithGeometry
      : coreSubjectRule.maxCountWithoutGeometry;

    const electiveCoreCredits =
      (hasGeometry ? coreSubjectRule.geometryCredits : 0) + coreCountIn78 * 3;
    const totalCoreCredits =
      coreSubjectRule.mandatoryCoreCredits + electiveCoreCredits;
    const isCoreLimitExceeded =
      coreCountIn78 > maxCoreCountIn78 ||
      totalCoreCredits > coreSubjectRule.maxTotalCoreCredits;
    const isArtRuleMet = artCountInTargetGroups >= artRule.requiredCount;

    return {
      pickedCredits,
      totalPickedSubjects,
      totalRequiredSubjects,
      totalCredits,
      artCountInTargetGroups,
      pickedArtNames,
      isArtRuleMet,
      hasGeometry,
      coreCountIn78,
      pickedCoreIn78Names,
      maxCoreCountIn78,
      electiveCoreCredits,
      totalCoreCredits,
      isCoreLimitExceeded,
    };
  }, [picks]);

  const visibleSemesters = React.useMemo(() => {
    if (gradeFilter === "all") return JEONGHYEON_SEMESTERS;
    const gradeNum = Number(gradeFilter);
    return JEONGHYEON_SEMESTERS.filter((s) => s.grade === gradeNum);
  }, [gradeFilter]);

  const progressPct = Math.min(
    100,
    Math.round(
      (stats.pickedCredits / JEONGHYEON_SCHOOL_INFO.summaryCredits.elective) *
        100
    )
  );

  const { artRule, coreSubjectRule } = JEONGHYEON_SELECTION_GUIDES;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      {/* Header Summary Card */}
      <section className="rounded-2xl border bg-gradient-to-br from-background via-background to-muted/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <SchoolIcon className="size-3.5" />
                {JEONGHYEON_SCHOOL_INFO.schoolName}
              </span>
              <span className="text-xs text-muted-foreground">
                {JEONGHYEON_SCHOOL_INFO.curriculumRevision}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {JEONGHYEON_SCHOOL_INFO.title}
            </h1>
            <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-muted-foreground">
              1학년은 전원 공통과목(학기당 29학점)을 이수하고, 2~3학년은{" "}
              <strong className="font-semibold text-foreground">
                선택과목군 1~10 (총 58학점)
              </strong>
              에서 필수 이수 규정과 국·영·수 81학점 제한을 지키며 과목을 골라 총{" "}
              <strong className="font-semibold text-foreground">192학점</strong>
              을 채웁니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              variant="outline"
              size="sm"
              render={<Link href="/study/high-school-credit" />}
            >
              <ArrowLeftIcon className="size-4" />
              7대 계열 탐색
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowOriginalImage((v) => !v)}
              className="cursor-pointer"
            >
              <ImageIcon className="size-4" />
              {showOriginalImage ? "원본 편제표 숨기기" : "원본 편제표 보기"}
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              size="sm"
              render={
                <a
                  href={JEONGHYEON_SCHOOL_INFO.homepage}
                  target="_blank"
                  rel="noreferrer"
                />
              }
            >
              <ExternalLinkIcon className="size-4" />
              학교 홈페이지
            </Button>
            {stats.totalPickedSubjects > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetPicks}
                className="cursor-pointer"
              >
                <RotateCcwIcon className="size-3.5" />
                선택 초기화
              </Button>
            ) : null}
          </div>
        </div>

        {/* Credit Meter */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border bg-card p-3.5">
            <div className="text-xs text-muted-foreground">학교 지정 교과</div>
            <div className="mt-1 text-lg font-bold">
              {JEONGHYEON_SCHOOL_INFO.summaryCredits.mandatory}학점
            </div>
            <div className="text-xs text-muted-foreground">
              1~3학년 필수 (국영수 70학점 포함)
            </div>
          </div>
          <div className="rounded-xl border bg-card p-3.5">
            <div className="text-xs text-muted-foreground">
              개별 학생 선택 (모의)
            </div>
            <div className="mt-1 text-lg font-bold text-primary">
              {stats.pickedCredits} /{" "}
              {JEONGHYEON_SCHOOL_INFO.summaryCredits.elective}학점
            </div>
            <div className="text-xs text-muted-foreground">
              {stats.totalPickedSubjects} / {stats.totalRequiredSubjects}과목
              선택
            </div>
          </div>
          <div className="rounded-xl border bg-card p-3.5">
            <div className="text-xs text-muted-foreground">
              창의적 체험활동
            </div>
            <div className="mt-1 text-lg font-bold">
              {JEONGHYEON_SCHOOL_INFO.summaryCredits.creativeActivity}학점
            </div>
            <div className="text-xs text-muted-foreground">
              학기당 3학점 (총 {JEONGHYEON_CREATIVE_ACTIVITIES.totalHours}시간)
            </div>
          </div>
          <div className="rounded-xl border bg-card p-3.5">
            <div className="text-xs text-muted-foreground">
              졸업 총 이수학점
            </div>
            <div className="mt-1 text-lg font-bold">
              {stats.totalCredits} /{" "}
              {JEONGHYEON_SCHOOL_INFO.summaryCredits.graduationTotal}학점
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Optional Original Image Preview */}
        {showOriginalImage ? (
          <div className="overflow-hidden rounded-xl border bg-card p-3">
            <div className="mb-2 text-xs font-medium text-muted-foreground">
              정현고등학교 2027학년도 입학생 교육과정 편제표 원본
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={JEONGHYEON_SCHOOL_INFO.originalImagePath}
              alt="정현고등학교 2027학년도 입학생 교육과정 편제표"
              className="mx-auto max-h-[680px] w-auto rounded-lg border object-contain"
            />
          </div>
        ) : null}
      </section>

      {/* 2 Official 정현고 Mandatory Selection Guides (Live Auto-Validator) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="size-5 text-primary" />
          <h2 className="text-base font-bold tracking-tight">
            정현고 과목 선택 필수 가이드 (실시간 자동 체크)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {/* Guide 1: Art 2 subjects rule */}
          <div
            className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
              stats.isArtRuleMet
                ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35"
                : "border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/35"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <PaletteIcon
                  className={`size-4 shrink-0 ${
                    stats.isArtRuleMet
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                />
                <h3 className="text-sm font-bold">* {artRule.title}</h3>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  stats.isArtRuleMet
                    ? "bg-emerald-600 text-white"
                    : "bg-amber-500 text-white"
                }`}
              >
                {stats.isArtRuleMet
                  ? `충족 (${stats.artCountInTargetGroups}/${artRule.requiredCount}개)`
                  : `필요 (${stats.artCountInTargetGroups}/${artRule.requiredCount}개)`}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-foreground/90">
              {artRule.description}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2 text-xs dark:border-white/10">
              <span className="text-muted-foreground">{artRule.note}</span>
              {stats.pickedArtNames.length > 0 ? (
                <span className="font-semibold text-foreground">
                  선택됨: {stats.pickedArtNames.join(", ")}
                </span>
              ) : (
                <span className="font-medium text-amber-800 dark:text-amber-200">
                  3-1 군9 + 3-2 군10에서 각 1개 선택
                </span>
              )}
            </div>
          </div>

          {/* Guide 2: 국·영·수 81학점 limit rule */}
          <div
            className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
              stats.isCoreLimitExceeded
                ? "border-rose-400 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-950/45"
                : "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/35"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {stats.isCoreLimitExceeded ? (
                  <AlertTriangleIcon className="size-4 shrink-0 text-rose-600 dark:text-rose-400" />
                ) : (
                  <InfoIcon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                <h3 className="text-sm font-bold">
                  ** {coreSubjectRule.title}
                </h3>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  stats.isCoreLimitExceeded
                    ? "bg-rose-600 text-white"
                    : "bg-emerald-600 text-white"
                }`}
              >
                {stats.isCoreLimitExceeded
                  ? `초과! (${stats.totalCoreCredits}/81학점)`
                  : `준수 (${stats.totalCoreCredits}/81학점)`}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-foreground/90">
              {coreSubjectRule.description}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2 text-xs dark:border-white/10">
              <span className="font-medium">
                군7·8 국영수:{" "}
                <strong
                  className={
                    stats.coreCountIn78 > stats.maxCoreCountIn78
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-foreground"
                  }
                >
                  {stats.coreCountIn78} / 최대 {stats.maxCoreCountIn78}개
                </strong>{" "}
                ({stats.hasGeometry ? "2-2 기하 수강 중" : "기하 미선택"})
              </span>
              <span className="text-muted-foreground">
                지정 {coreSubjectRule.mandatoryCoreCredits} + 선택{" "}
                {stats.electiveCoreCredits} ={" "}
                <strong className="text-foreground">
                  {stats.totalCoreCredits}학점
                </strong>
              </span>
            </div>
            {stats.isCoreLimitExceeded ? (
              <div className="rounded-lg bg-rose-600/10 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                국·영·수 총 81학점을 초과했습니다! 선택과목군 7·8의 국·영·수
                과목({stats.pickedCoreIn78Names.join(", ")}) 중{" "}
                {stats.coreCountIn78 - stats.maxCoreCountIn78}개를 다른 교과로
                바꿔주세요.
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Filters: Grade Filter + Field Recommendation Highlight */}
      <section className="flex flex-col gap-3 rounded-xl border bg-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">
            학년 보기:
          </span>
          {[
            { id: "all", label: "전체 (1~3학년)" },
            { id: "1", label: "1학년 (공통)" },
            { id: "2", label: "2학년 (선택 시작)" },
            { id: "3", label: "3학년 (심화 선택)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGradeFilter(tab.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                gradeFilter === tab.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
            <SparklesIcon className="size-3.5 text-amber-500" />
            계열 추천 강조:
          </span>
          <select
            value={highlightFieldId}
            onChange={(e) => setHighlightFieldId(e.target.value)}
            className="rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="liked">
              내가 찜한 계열 ({likedFields.length}개)
            </option>
            <option value="none">강조 끄기</option>
            {ACADEMIC_FIELDS.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name} 추천 과목 강조
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Semester-by-Semester Curriculum Cards */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {visibleSemesters.map((sem) => {
          const semPickedCredits = sem.electiveGroups.reduce((sum, g) => {
            const chosen = Array.isArray(picks[g.id]) ? picks[g.id] : [];
            return sum + chosen.length * g.creditsPerSubject;
          }, 0);

          return (
            <section
              key={sem.id}
              className="flex flex-col rounded-2xl border bg-card p-4 sm:p-5 space-y-4"
            >
              {/* Semester Title Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center rounded-lg bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                    {sem.id}
                  </span>
                  <h3 className="text-base font-bold">{sem.label}</h3>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  <span className="rounded-md bg-muted px-2 py-0.5 font-medium">
                    지정 {sem.mandatoryCredits}학점
                  </span>
                  {sem.electiveCredits > 0 ? (
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                      선택 {semPickedCredits}/{sem.electiveCredits}학점
                    </span>
                  ) : (
                    <span className="rounded-md bg-muted/60 px-2 py-0.5 text-muted-foreground">
                      선택 없음
                    </span>
                  )}
                  <span className="rounded-md border px-2 py-0.5 text-muted-foreground">
                    창체 +{sem.creativeCredits}
                  </span>
                </div>
              </div>

              {/* Mandatory Subjects */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-muted-foreground">
                  학교 지정 과목 ({sem.mandatorySubjects.length}과목 ·{" "}
                  {sem.mandatoryCredits}학점)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sem.mandatorySubjects.map((subj) => (
                    <span
                      key={subj.name}
                      className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1 text-xs"
                    >
                      <span className="font-medium text-foreground">
                        {subj.name}
                      </span>
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {subj.credits}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Elective Groups */}
              {sem.electiveGroups.length > 0 ? (
                <div className="space-y-3 border-t pt-3">
                  <div className="text-xs font-semibold text-muted-foreground">
                    개별 학생 선택 (클릭해 모의 선택)
                  </div>
                  {sem.electiveGroups.map((group) => {
                    const chosen = Array.isArray(picks[group.id])
                      ? picks[group.id]
                      : [];
                    const isComplete = chosen.length === group.pickCount;
                    const isArtGroup =
                      group.id === "group-9" || group.id === "group-10";
                    const isCoreRestrictedGroup =
                      group.id === "group-7" || group.id === "group-8";

                    return (
                      <div
                        key={group.id}
                        className="rounded-xl border bg-background p-3.5 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold">
                              {group.name}
                            </span>
                            <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                              과목당 {group.creditsPerSubject}학점 ·{" "}
                              <strong className="text-foreground">
                                택 {group.pickCount}
                              </strong>
                            </span>
                            {isArtGroup ? (
                              <span className="rounded-md bg-pink-100 px-1.5 py-0.5 text-[11px] font-semibold text-pink-800 dark:bg-pink-900/50 dark:text-pink-200">
                                * 예술 필수 포함
                              </span>
                            ) : null}
                            {isCoreRestrictedGroup ? (
                              <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200">
                                ** 국영수 제한 적용
                              </span>
                            ) : null}
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              isComplete
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground"
                            }`}
                          >
                            {chosen.length} / {group.pickCount} 선택
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {group.subjects.map((subj) => {
                            const isPicked = chosen.includes(subj.name);
                            const isRecommended =
                              activeHighlightFieldIds.length > 0 &&
                              subj.fields.some((fId) =>
                                activeHighlightFieldIds.includes(fId)
                              );
                            const areaTag = getAreaTag(subj.area);

                            return (
                              <button
                                key={subj.name}
                                type="button"
                                onClick={() =>
                                  toggleGroupSubject(
                                    group.id,
                                    subj.name,
                                    group.pickCount
                                  )
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                                  isPicked
                                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                                    : isRecommended
                                      ? "border-amber-400 bg-amber-50 text-amber-950 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-100"
                                      : "bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                                }`}
                              >
                                <CheckCircle2Icon
                                  className={`size-3.5 shrink-0 ${
                                    isPicked ? "opacity-100" : "opacity-30"
                                  }`}
                                />
                                <span>{subj.name}</span>
                                {areaTag ? (
                                  <span
                                    className={`rounded px-1 text-[10px] font-bold ${
                                      isPicked
                                        ? "bg-primary-foreground/20 text-primary-foreground"
                                        : areaTag.cls
                                    }`}
                                  >
                                    {areaTag.label}
                                  </span>
                                ) : null}
                                {!isPicked && isRecommended ? (
                                  <span className="rounded bg-amber-200/80 px-1 text-[10px] font-bold text-amber-900 dark:bg-amber-800 dark:text-amber-100">
                                    추천
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed bg-muted/20 p-3 text-xs text-muted-foreground">
                  1학년은 선택과목 없이 공통과목 중심으로 기초를 다지며,
                  2~3학년 선택과목을 탐색하는 시기예요.
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Creative Experiential Activities Footer */}
      <section className="rounded-2xl border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold">
            창의적 체험활동 (매 학기 48시간 · 3학점 / 총 288시간 · 18학점)
          </h3>
          <span className="text-xs text-muted-foreground">
            교과 174학점 + 창체 18학점 = 졸업 192학점
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {JEONGHYEON_CREATIVE_ACTIVITIES.areas.map((area) => (
            <div
              key={area.name}
              className="flex items-center justify-between rounded-xl border bg-background px-4 py-3 text-xs"
            >
              <span className="font-semibold">{area.name}</span>
              <span className="text-muted-foreground">
                학기당 {area.hoursPerSemester}시간 · 총 {area.totalHours}시간
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
