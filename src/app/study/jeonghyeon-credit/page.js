import { JeonghyeonCurriculumPlanner } from "@/components/jeonghyeon-curriculum-planner";

export const metadata = {
  title: "정현고 2027 과목 선택",
  description:
    "정현고등학교 2027학년도 입학생 교육과정 편제표, 필수 예술 2과목 및 국·영·수 81학점 제한 실시간 자동 검증 모의 수강신청",
};

export default function JeonghyeonCreditPage() {
  return <JeonghyeonCurriculumPlanner />;
}
