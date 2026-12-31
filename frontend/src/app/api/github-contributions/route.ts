import { NextRequest, NextResponse } from 'next/server';

export const revalidate = 3600; // Cache for 1 hour

const GITHUB_USERNAME = 'Vinish-3110';

interface RawContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const currentYear = String(new Date().getFullYear());
  const yearParam = searchParams.get('year') || currentYear;
  if (!/^20\d{2}$/.test(yearParam) || yearParam > currentYear) {
    return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
  }

  // The current year shows a rolling last-12-months calendar, like GitHub does.
  const isCurrentYear = yearParam === currentYear;
  const apiYear = isCurrentYear ? 'last' : yearParam;

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=${apiYear}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) {
      throw new Error(`GitHub contributions API returned ${res.status}`);
    }

    const data = await res.json();
    const days: RawContributionDay[] = data.contributions || [];
    const totalCount =
      data.total?.lastYear ??
      data.total?.[yearParam] ??
      days.reduce((acc: number, d: RawContributionDay) => acc + d.count, 0);

    // Group days into weeks of 7 days, aligned to Sunday start
    const weeks: { days: RawContributionDay[] }[] = [];
    let currentWeek: RawContributionDay[] = [];

    if (days.length > 0) {
      const [fy, fm, fd] = days[0].date.split('-').map(Number);
      const firstDate = new Date(fy, fm - 1, fd);
      const startPadding = firstDate.getDay(); // 0 = Sun

      for (let i = 0; i < startPadding; i++) {
        currentWeek.push({ date: '', count: 0, level: 0 });
      }

      for (const day of days) {
        currentWeek.push(day);
        if (currentWeek.length === 7) {
          weeks.push({ days: currentWeek });
          currentWeek = [];
        }
      }

      if (currentWeek.length > 0) {
        while (currentWeek.length < 7) {
          currentWeek.push({ date: '', count: 0, level: 0 });
        }
        weeks.push({ days: currentWeek });
      }
    }

    // Determine month label positions
    const standardMonths = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    const months: { name: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    weeks.forEach((w, wIdx) => {
      const validDay = w.days.find((d) => d.date);
      if (validDay) {
        const [, mStr] = validDay.date.split('-').map(Number);
        const mIndex = mStr - 1;
        if (mIndex !== lastMonth) {
          months.push({ name: standardMonths[mIndex], weekIndex: wIdx });
          lastMonth = mIndex;
        }
      }
    });

    // A label needs about three columns, so skip a month that has less room than that.
    const visibleMonths = months.filter((month, index) => {
      const nextStart = months[index + 1]?.weekIndex ?? weeks.length;
      return nextStart - month.weekIndex >= 3;
    });

    const totalText =
      isCurrentYear
        ? `${totalCount.toLocaleString()} contributions in the last year`
        : `${totalCount.toLocaleString()} contributions in ${yearParam}`;

    return NextResponse.json({
      year: yearParam,
      totalContributions: totalText,
      title: totalText,
      months: visibleMonths,
      weeks,
      username: GITHUB_USERNAME,
    });
  } catch (error) {
    console.error('Failed to fetch live GitHub contributions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch live contributions', username: GITHUB_USERNAME },
      { status: 500 }
    );
  }
}
