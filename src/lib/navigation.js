export const SITE_TITLE = "까치집";
export const SITE_SUBTITLE = "우리 가족 홈";

export const NAV_MAIN = [
  {
    title: "공부하자",
    url: "/study/high-school-credit",
    icon: "book",
    isActive: true,
    items: [
      {
        title: "하윤아 고교학점제가 뭐냐?",
        url: "/study/high-school-credit",
      },
      {
        title: "정현고 2027 과목 선택",
        url: "/study/jeonghyeon-credit",
      },
    ],
  },
];

export function getBreadcrumbs(pathname) {
  for (const group of NAV_MAIN) {
    if (group.items) {
      for (const item of group.items) {
        if (pathname === item.url) {
          return [
            { title: SITE_TITLE, url: "/" },
            { title: group.title, url: group.url },
            { title: item.title },
          ];
        }
      }
    }
    if (pathname === group.url) {
      return [{ title: SITE_TITLE, url: "/" }, { title: group.title }];
    }
  }
  return [{ title: SITE_TITLE }];
}
