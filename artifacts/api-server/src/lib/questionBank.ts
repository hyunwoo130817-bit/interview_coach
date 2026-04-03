export type BankQuestionSeed = {
  schoolType: string;
  category: string;
  difficulty: string;
  text: string;
};

export const QUESTION_BANK: BankQuestionSeed[] = [
  // ===== 과학고 =====
  // 수학/과학 지식
  { schoolType: "과학고", category: "수학/과학", difficulty: "hard", text: "소수(prime number)가 무한히 많다는 사실을 어떻게 증명할 수 있는지 설명해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "hard", text: "피타고라스 정리를 본인이 생각하는 방식으로 증명해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "medium", text: "일상생활에서 이차함수를 활용하는 예시를 두 가지 이상 들어보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "hard", text: "뉴턴의 운동 제3법칙(작용-반작용)이 실제로 적용되는 사례를 설명하고, 일상의 예시와 연결해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "medium", text: "DNA 이중나선 구조의 특징과 그 발견이 생물학에서 갖는 의미를 설명해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "medium", text: "화학 결합의 종류(이온, 공유, 금속)를 구분하고 각각의 특성을 비교해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "hard", text: "에너지 보존 법칙을 기반으로 롤러코스터의 최고점과 최저점에서의 속력 관계를 설명해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "easy", text: "광합성과 세포호흡의 공통점과 차이점을 설명해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "medium", text: "주기율표에서 같은 족(group) 원소들이 비슷한 화학적 성질을 갖는 이유를 설명해보세요." },
  { schoolType: "과학고", category: "수학/과학", difficulty: "hard", text: "확률과 통계에서 기댓값(Expected Value)의 개념을 설명하고 실생활 응용 사례를 들어보세요." },
  // 연구 역량
  { schoolType: "과학고", category: "연구역량", difficulty: "medium", text: "직접 수행한 과학 탐구 활동이나 실험이 있다면 그 과정과 결과를 설명해보세요." },
  { schoolType: "과학고", category: "연구역량", difficulty: "medium", text: "과학적 가설을 세우고 검증하는 과정에서 가장 중요한 단계가 무엇이라고 생각하나요?" },
  { schoolType: "과학고", category: "연구역량", difficulty: "easy", text: "실험에서 대조군과 실험군을 나누는 이유를 설명해보세요." },
  { schoolType: "과학고", category: "연구역량", difficulty: "hard", text: "데이터를 수집할 때 발생할 수 있는 오류의 종류와 이를 최소화하는 방법을 설명해보세요." },
  { schoolType: "과학고", category: "연구역량", difficulty: "medium", text: "최근 관심 있는 과학 이슈나 연구 트렌드를 하나 소개하고 그 이유를 말해보세요." },
  // 창의적 사고
  { schoolType: "과학고", category: "창의적사고", difficulty: "medium", text: "지구 온난화 문제를 과학기술로 해결하기 위한 아이디어를 제시해보세요." },
  { schoolType: "과학고", category: "창의적사고", difficulty: "easy", text: "일상 속 불편한 점을 과학 원리를 이용해 해결할 수 있는 아이디어를 말해보세요." },
  { schoolType: "과학고", category: "창의적사고", difficulty: "hard", text: "현재 존재하는 기술이나 발명품 중 하나를 개선한다면 어떻게 하겠습니까?" },
  { schoolType: "과학고", category: "창의적사고", difficulty: "medium", text: "과학과 예술의 공통점이 있다면 무엇이라고 생각하나요?" },
  { schoolType: "과학고", category: "창의적사고", difficulty: "medium", text: "미래에 본인이 해결하고 싶은 과학적 문제가 있다면 무엇인가요?" },
  // 인성 (공통)
  { schoolType: "과학고", category: "인성", difficulty: "easy", text: "과학고에 지원하게 된 동기와 입학 후 이루고 싶은 목표를 말해보세요." },
  { schoolType: "과학고", category: "인성", difficulty: "easy", text: "팀 프로젝트에서 갈등이 생겼을 때 어떻게 해결했는지 경험을 이야기해보세요." },
  { schoolType: "과학고", category: "인성", difficulty: "medium", text: "과학자에게 가장 중요한 덕목이 무엇이라고 생각하나요?" },
  { schoolType: "과학고", category: "인성", difficulty: "easy", text: "어려운 문제를 끝까지 포기하지 않고 해결했던 경험을 말해보세요." },
  { schoolType: "과학고", category: "인성", difficulty: "medium", text: "과학 연구에서 윤리가 중요한 이유는 무엇이라고 생각하나요?" },

  // ===== 자사고 =====
  // 리더십
  { schoolType: "자사고", category: "리더십", difficulty: "medium", text: "자신이 리더로서 어떤 역할을 했는지 구체적인 경험을 이야기해보세요." },
  { schoolType: "자사고", category: "리더십", difficulty: "easy", text: "좋은 리더와 나쁜 리더의 차이점이 무엇이라고 생각하나요?" },
  { schoolType: "자사고", category: "리더십", difficulty: "medium", text: "그룹에서 의견 충돌이 있을 때 어떻게 조율했는지 말해보세요." },
  { schoolType: "자사고", category: "리더십", difficulty: "hard", text: "본인이 속한 집단을 변화시키기 위해 노력한 경험이 있다면 말해보세요." },
  { schoolType: "자사고", category: "리더십", difficulty: "medium", text: "팀원들의 동기를 높이기 위해 어떤 방법을 사용하겠습니까?" },
  { schoolType: "자사고", category: "리더십", difficulty: "easy", text: "리더십을 발휘하기 위해 평소에 어떤 노력을 하고 있나요?" },
  { schoolType: "자사고", category: "리더십", difficulty: "hard", text: "리더가 실패했을 때 어떻게 대처해야 한다고 생각하나요?" },
  // 자기 주도적 학습
  { schoolType: "자사고", category: "자기주도학습", difficulty: "easy", text: "스스로 목표를 세우고 공부한 경험을 이야기해보세요." },
  { schoolType: "자사고", category: "자기주도학습", difficulty: "medium", text: "어렵거나 흥미 없는 과목을 어떻게 극복했는지 말해보세요." },
  { schoolType: "자사고", category: "자기주도학습", difficulty: "medium", text: "학교 수업 외에 스스로 공부한 분야가 있다면 소개해보세요." },
  { schoolType: "자사고", category: "자기주도학습", difficulty: "hard", text: "실패한 경험에서 무엇을 배웠고 어떻게 성장했나요?" },
  { schoolType: "자사고", category: "자기주도학습", difficulty: "medium", text: "시간 관리를 어떻게 하고 있는지 본인만의 방법을 소개해주세요." },
  // 진로/미래 계획
  { schoolType: "자사고", category: "진로계획", difficulty: "easy", text: "10년 후 본인의 모습을 그려보고 그 목표를 위해 지금 무엇을 하고 있는지 말해보세요." },
  { schoolType: "자사고", category: "진로계획", difficulty: "medium", text: "꿈꾸는 직업이나 진로가 있다면 그 이유와 함께 소개해보세요." },
  { schoolType: "자사고", category: "진로계획", difficulty: "medium", text: "자사고 진학이 본인의 미래 계획에 어떻게 도움이 될 것 같나요?" },
  { schoolType: "자사고", category: "진로계획", difficulty: "hard", text: "사회가 필요로 하는 인재는 어떤 사람이라고 생각하며, 본인은 그런 인재가 되기 위해 어떤 준비를 하고 있나요?" },
  { schoolType: "자사고", category: "진로계획", difficulty: "medium", text: "본인이 사회에 기여할 수 있는 가장 큰 강점은 무엇이라고 생각하나요?" },
  // 학교 생활/활동
  { schoolType: "자사고", category: "학교활동", difficulty: "easy", text: "중학교 생활 중 가장 자랑스러운 활동이나 성취를 이야기해보세요." },
  { schoolType: "자사고", category: "학교활동", difficulty: "medium", text: "동아리 활동이나 봉사활동에서 배운 점을 이야기해보세요." },
  { schoolType: "자사고", category: "학교활동", difficulty: "easy", text: "학교생활에서 가장 힘들었던 순간과 그것을 극복한 방법을 말해보세요." },
  // 인성
  { schoolType: "자사고", category: "인성", difficulty: "easy", text: "자사고에 지원한 이유와 입학 후 하고 싶은 일을 말해보세요." },
  { schoolType: "자사고", category: "인성", difficulty: "medium", text: "친구들 사이에서 본인은 어떤 역할을 하는 사람인가요?" },
  { schoolType: "자사고", category: "인성", difficulty: "medium", text: "불공정하다고 느꼈던 상황에서 어떻게 대처했는지 이야기해보세요." },
  { schoolType: "자사고", category: "인성", difficulty: "hard", text: "본인이 살고 싶은 사회는 어떤 모습이며, 그런 사회를 만들기 위해 개인이 할 수 있는 일은 무엇인가요?" },
  { schoolType: "자사고", category: "인성", difficulty: "medium", text: "도움이 필요한 사람을 위해 솔선수범했던 경험을 이야기해보세요." },

  // ===== 외고·국제고 =====
  // 외국어 능력
  { schoolType: "외고·국제고", category: "외국어능력", difficulty: "medium", text: "지원하는 언어(영어/일어/중국어 등)에 관심을 갖게 된 계기와 지금까지의 학습 과정을 설명해보세요." },
  { schoolType: "외고·국제고", category: "외국어능력", difficulty: "medium", text: "외국어를 학습하면서 가장 어려웠던 점과 그것을 극복한 방법을 말해보세요." },
  { schoolType: "외고·국제고", category: "외국어능력", difficulty: "easy", text: "외국어 실력을 높이기 위해 본인만의 학습 방법이 있다면 소개해보세요." },
  { schoolType: "외고·국제고", category: "외국어능력", difficulty: "hard", text: "언어와 문화의 관계에 대해 본인의 생각을 말해보세요." },
  { schoolType: "외고·국제고", category: "외국어능력", difficulty: "medium", text: "외국어로 의사소통하면서 오해가 생겼던 경험이 있다면, 어떻게 해결했는지 말해보세요." },
  // 국제 감각
  { schoolType: "외고·국제고", category: "국제감각", difficulty: "medium", text: "최근 국제 사회에서 가장 주목받는 이슈가 무엇이라고 생각하며, 그에 대한 본인의 견해를 말해보세요." },
  { schoolType: "외고·국제고", category: "국제감각", difficulty: "hard", text: "국제 분쟁이나 갈등을 해결하는 데 있어 외교의 역할이 무엇이라고 생각하나요?" },
  { schoolType: "외고·국제고", category: "국제감각", difficulty: "medium", text: "세계 여러 나라의 문화 중 특별히 관심 있는 나라와 그 이유를 말해보세요." },
  { schoolType: "외고·국제고", category: "국제감각", difficulty: "easy", text: "글로벌 시대에 외고/국제고 출신이 사회에 기여할 수 있는 방법을 이야기해보세요." },
  { schoolType: "외고·국제고", category: "국제감각", difficulty: "hard", text: "우리나라와 지원 언어권 나라 사이의 역사적 관계에 대해 알고 있는 것을 이야기해보세요." },
  // 문화적 이해
  { schoolType: "외고·국제고", category: "문화이해", difficulty: "medium", text: "다른 문화권의 사람들과 교류한 경험이 있다면 그때 느낀 점을 말해보세요." },
  { schoolType: "외고·국제고", category: "문화이해", difficulty: "easy", text: "문화 다양성이 중요한 이유가 무엇이라고 생각하나요?" },
  { schoolType: "외고·국제고", category: "문화이해", difficulty: "medium", text: "한국 문화를 외국에 알리고 싶다면 어떤 방법으로, 어떤 문화를 소개하겠습니까?" },
  { schoolType: "외고·국제고", category: "문화이해", difficulty: "hard", text: "문화 충격(cultural shock)을 경험한 적이 있거나 상상해본다면 어떻게 극복할 것 같은지 말해보세요." },
  { schoolType: "외고·국제고", category: "문화이해", difficulty: "medium", text: "다국적 팀에서 협업할 때 중요한 것이 무엇이라고 생각하나요?" },
  // 글로벌 진로
  { schoolType: "외고·국제고", category: "글로벌진로", difficulty: "easy", text: "외고/국제고 졸업 후 어떤 진로를 꿈꾸고 있으며 그 이유를 말해보세요." },
  { schoolType: "외고·국제고", category: "글로벌진로", difficulty: "medium", text: "국제적으로 활동하는 직업인에게 가장 중요한 역량은 무엇이라고 생각하나요?" },
  { schoolType: "외고·국제고", category: "글로벌진로", difficulty: "medium", text: "외교관, 통역사, 국제기구 직원 등 국제 관련 직업 중 하나를 선택한다면 무엇을 선택하고 왜인지 말해보세요." },
  { schoolType: "외고·국제고", category: "글로벌진로", difficulty: "hard", text: "우리나라의 국제적 위상을 높이기 위해 본인이 할 수 있는 역할은 무엇이라고 생각하나요?" },
  // 인성
  { schoolType: "외고·국제고", category: "인성", difficulty: "easy", text: "외고/국제고에 지원한 이유와 입학 후 목표를 말해보세요." },
  { schoolType: "외고·국제고", category: "인성", difficulty: "medium", text: "다양한 배경을 가진 사람들과 어울리기 위해 중요한 것이 무엇이라고 생각하나요?" },
  { schoolType: "외고·국제고", category: "인성", difficulty: "medium", text: "본인이 생각하는 세계 시민(global citizen)의 덕목은 무엇인가요?" },
  { schoolType: "외고·국제고", category: "인성", difficulty: "hard", text: "외국어를 배우는 것이 단순히 언어 기술을 익히는 것 이상의 의미가 있다면 무엇이라고 생각하나요?" },
  { schoolType: "외고·국제고", category: "인성", difficulty: "easy", text: "외국 문화에서 배울 점이 있다면 무엇이며, 반대로 한국 문화에서 자랑스러운 것은 무엇인가요?" },

  // ===== 공통 질문 (모든 학교 유형) =====
  { schoolType: "공통", category: "인성", difficulty: "easy", text: "자기소개를 1분 안에 해보세요." },
  { schoolType: "공통", category: "인성", difficulty: "easy", text: "본인의 강점과 약점을 솔직하게 말해보세요." },
  { schoolType: "공통", category: "인성", difficulty: "medium", text: "가장 존경하는 인물은 누구이며 그 이유는 무엇인가요?" },
  { schoolType: "공통", category: "인성", difficulty: "easy", text: "지금까지 살아오면서 가장 잘했다고 생각하는 일은 무엇인가요?" },
  { schoolType: "공통", category: "인성", difficulty: "medium", text: "삶에서 가장 소중하게 생각하는 가치는 무엇인가요?" },
  { schoolType: "공통", category: "인성", difficulty: "medium", text: "본인의 꿈과 그 꿈을 이루기 위해 지금 어떤 노력을 하고 있는지 말해보세요." },
  { schoolType: "공통", category: "인성", difficulty: "hard", text: "옳다고 생각하는 것을 지키기 위해 불이익을 감수해야 했던 경험이 있나요?" },
  { schoolType: "공통", category: "인성", difficulty: "medium", text: "최근 읽은 책 중 가장 인상 깊었던 책과 그 이유를 말해보세요." },
  { schoolType: "공통", category: "인성", difficulty: "easy", text: "스트레스를 받을 때 어떻게 해소하나요?" },
  { schoolType: "공통", category: "인성", difficulty: "medium", text: "중학교 3년 동안 본인이 가장 많이 성장했다고 느끼는 부분은 무엇인가요?" },
  { schoolType: "공통", category: "공동체", difficulty: "medium", text: "나와 다른 의견을 가진 사람을 설득해본 경험이 있다면 이야기해보세요." },
  { schoolType: "공통", category: "공동체", difficulty: "easy", text: "봉사활동이나 사회 기여 활동을 해본 적이 있다면 그 경험과 느낀 점을 말해보세요." },
  { schoolType: "공통", category: "공동체", difficulty: "hard", text: "우리 사회에서 가장 시급하게 해결해야 할 문제가 무엇이라고 생각하나요?" },
  { schoolType: "공통", category: "공동체", difficulty: "medium", text: "학교와 가정에서 본인이 맡은 역할에 대해 이야기해보세요." },
  { schoolType: "공통", category: "공동체", difficulty: "easy", text: "친구가 어려운 상황에 처했을 때 어떻게 도와주었는지 이야기해보세요." },
  { schoolType: "공통", category: "학습역량", difficulty: "medium", text: "가장 좋아하는 과목과 싫어하는 과목, 그리고 각각의 이유를 말해보세요." },
  { schoolType: "공통", category: "학습역량", difficulty: "easy", text: "공부할 때 본인만의 특별한 방법이나 습관이 있다면 소개해보세요." },
  { schoolType: "공통", category: "학습역량", difficulty: "medium", text: "성적이 떨어지거나 시험을 망쳤을 때 어떻게 대처했는지 이야기해보세요." },
  { schoolType: "공통", category: "학습역량", difficulty: "hard", text: "AI 시대에 학생들이 갖추어야 할 가장 중요한 역량은 무엇이라고 생각하나요?" },
  { schoolType: "공통", category: "학습역량", difficulty: "medium", text: "지식을 습득하는 것과 지혜를 쌓는 것의 차이가 무엇이라고 생각하나요?" },
];
