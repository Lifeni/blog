import dayjs from '@libs/dayjs'

export interface ContributionDay {
  date: string
  count: number
  level: number
}

export interface ContributionMonth {
  label: string
  column: number
}

export interface ContributionCalendar {
  total: number
  weeks: (ContributionDay | null)[][]
  months: ContributionMonth[]
}

export interface LatestCommit {
  repo: string
  repoUrl: string
  commitUrl: string
  message: string
  date: string
}

interface GraphqlCommit {
  messageHeadline: string
  committedDate: string
  url: string
}

interface GraphqlRepository {
  name: string
  url: string
  defaultBranchRef: {
    target: {
      history?: {
        nodes?: (GraphqlCommit | null)[]
      }
    } | null
  } | null
}

interface GraphqlResponse {
  data?: {
    user?: {
      repositories?: {
        nodes?: (GraphqlRepository | null)[]
      }
    } | null
  } | null
  errors?: { message: string }[]
}

const getPreviousYears = (): number[] => {
  const currentYear = dayjs().year()
  return [currentYear - 2, currentYear - 1]
}

const parseCount = (text: string): number => {
  const count = text.match(/(\d+)\s+contributions?/)
  return count ? Number(count[1]) : 0
}

const parsePublicDays = (html: string): ContributionDay[] => {
  const counts = new Map(
    Array.from(
      html.matchAll(
        /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g,
      ),
      match => [match[1], parseCount(match[2])] as [string, number],
    ),
  )

  return Array.from(
    html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g),
    match => {
      const tag = match[0]
      const id = tag.match(/\bid="([^"]+)"/)?.[1]
      const level = Number(tag.match(/\bdata-level="(\d+)"/)?.[1] ?? 0)
      return {
        date: match[1],
        count: id ? (counts.get(id) ?? 0) : 0,
        level: Math.min(4, Math.max(0, level)),
      }
    },
  )
}

const fetchPublicDays = async (
  username: string,
  range?: { from: string; to: string },
): Promise<ContributionDay[]> => {
  const url = new URL(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
  )
  if (range) {
    url.searchParams.set('from', range.from)
    url.searchParams.set('to', range.to)
  }

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; lifeni.life)',
      Accept: 'text/html',
      'Accept-Language': 'en',
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })

  if (!response.ok) {
    throw new Error(`GitHub contributions request failed: ${response.status}`)
  }

  const days = parsePublicDays(await response.text())
  if (days.length === 0) {
    throw new Error('GitHub contribution days are missing')
  }

  return days
}

const fetchPublic = async (username: string): Promise<ContributionDay[]> => {
  const [recent, ...history] = await Promise.allSettled([
    fetchPublicDays(username),
    ...getPreviousYears().map(year =>
      fetchPublicDays(username, {
        from: `${year}-01-01`,
        to: `${year}-12-31`,
      }),
    ),
  ])

  if (recent.status === 'rejected') {
    throw recent.reason
  }

  return [
    ...recent.value,
    ...history
      .filter(
        (result): result is PromiseFulfilledResult<ContributionDay[]> =>
          result.status === 'fulfilled',
      )
      .flatMap(result => result.value),
  ]
}

const buildCalendar = (days: ContributionDay[]): ContributionCalendar => {
  const sorted = [...new Map(days.map(day => [day.date, day])).values()].sort(
    (a, b) => a.date.localeCompare(b.date),
  )
  if (sorted.length === 0) {
    return { total: 0, weeks: [], months: [] }
  }

  const first = dayjs(sorted[0].date)
  const start = first.subtract(first.day(), 'day')
  const lastDate = sorted[sorted.length - 1].date
  const last = dayjs(lastDate)
  const weekCount = Math.floor(last.diff(start, 'day') / 7) + 1
  const weeks: (ContributionDay | null)[][] = Array.from(
    { length: weekCount },
    () => Array<ContributionDay | null>(7).fill(null),
  )

  sorted.forEach(day => {
    const offset = Math.round(dayjs(day.date).diff(start, 'day'))
    weeks[Math.floor(offset / 7)][offset % 7] = day
  })

  const boundaryMonths = sorted
    .filter(day => dayjs(day.date).date() === 1)
    .map(day => ({
      label: dayjs(day.date).format('M 月'),
      column: Math.floor(Math.round(dayjs(day.date).diff(start, 'day')) / 7),
    }))

  const months = boundaryMonths.some(month => month.column === 0)
    ? boundaryMonths
    : [
        {
          label: dayjs(sorted[0].date).format('M 月'),
          column: 0,
        },
        ...boundaryMonths,
      ]

  const pastYearStart = dayjs(lastDate).subtract(1, 'year')
  const total = sorted
    .filter(day => !dayjs(day.date).isBefore(pastYearStart))
    .reduce((sum, day) => sum + day.count, 0)

  return {
    total,
    weeks,
    months,
  }
}

export const getContributions = async (
  username: string,
): Promise<ContributionCalendar | null> => {
  try {
    return buildCalendar(await fetchPublic(username))
  } catch (error) {
    console.warn('Failed to fetch GitHub contributions', error)
    return null
  }
}

const decodeHtml = (text: string): string =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')

const parseAtomDate = (entry: string): string | null => {
  const match = entry.match(
    /<updated>\s*(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})\s+UTC\s*<\/updated>/,
  )
  return match ? `${match[1]}T${match[2]}Z` : null
}

const parseAtomCommits = (
  entry: string,
): {
  owner: string
  repo: string
  sha: string
  message: string
}[] =>
  Array.from(
    entry.matchAll(
      /<a[^>]*href="\/([^"'/]+)\/([^"'/]+)\/commit\/([0-9a-f]{40})"[^>]*>[\s\S]*?<\/a>[\s\S]*?<blockquote>\s*([\s\S]*?)\s*<\/blockquote>/g,
    ),
    match => ({
      owner: match[1],
      repo: match[2],
      sha: match[3],
      message:
        decodeHtml(match[4].replace(/<[^>]+>/g, ' '))
          .split(/\r?\n/)
          .map(line => line.trim())
          .find(line => line.length > 0) ?? '',
    }),
  ).filter(commit => commit.message.length > 0)

const parseAtomEntry = (rawEntry: string): LatestCommit | null => {
  const entry = decodeHtml(rawEntry)
  const date = parseAtomDate(entry)
  if (!date) {
    return null
  }

  const commits = parseAtomCommits(entry)
  if (commits.length === 0) {
    return null
  }

  const compare = entry.match(/\/compare\/[0-9a-f]+\.\.\.([0-9a-f]+)/)
  const head = compare
    ? commits.find(commit => commit.sha.startsWith(compare[1]))
    : undefined
  const commit = head ?? commits[commits.length - 1]

  return {
    repo: commit.repo,
    repoUrl: `https://github.com/${commit.owner}/${commit.repo}`,
    commitUrl: `https://github.com/${commit.owner}/${commit.repo}/commit/${commit.sha}`,
    message: commit.message,
    date,
  }
}

const parseAtom = (xml: string): LatestCommit | null =>
  Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g))
    .map(match => parseAtomEntry(match[1]))
    .filter((commit): commit is LatestCommit => commit !== null)
    .sort((a, b) => dayjs(b.date).unix() - dayjs(a.date).unix())[0] ?? null

const fetchAtomCommit = async (
  username: string,
): Promise<LatestCommit | null> => {
  const response = await fetch(
    `https://github.com/${encodeURIComponent(username)}.atom`,
    {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; lifeni.life)',
        Accept: 'application/atom+xml',
        'Accept-Language': 'en',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    },
  )

  if (!response.ok) {
    throw new Error(`GitHub atom request failed: ${response.status}`)
  }

  return parseAtom(await response.text())
}

const latestCommitQuery = `
  query LatestCommit($login: String!) {
    user(login: $login) {
      repositories(
        first: 20
        ownerAffiliations: OWNER
        privacy: PUBLIC
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          name
          url
          defaultBranchRef {
            target {
              ... on Commit {
                history(first: 1) {
                  nodes {
                    messageHeadline
                    committedDate
                    url
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`

const getGithubToken = (): string | undefined =>
  (process.env.GITHUB_TOKEN || import.meta.env.GITHUB_TOKEN)?.trim()

const fetchGraphqlCommit = async (
  username: string,
  token: string,
): Promise<LatestCommit | null> => {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (compatible; lifeni.life)',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      query: latestCommitQuery,
      variables: { login: username },
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })

  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed: ${response.status}`)
  }

  const payload = (await response.json()) as GraphqlResponse
  const error = payload.errors?.[0]
  if (error) {
    throw new Error(`GitHub GraphQL error: ${error.message}`)
  }

  return (
    (payload.data?.user?.repositories?.nodes ?? [])
      .filter((repo): repo is GraphqlRepository => repo !== null)
      .flatMap(repo =>
        (repo.defaultBranchRef?.target?.history?.nodes ?? [])
          .filter((commit): commit is GraphqlCommit => commit !== null)
          .map(commit => ({
            repo: repo.name,
            repoUrl: repo.url,
            commitUrl: commit.url,
            message: commit.messageHeadline,
            date: commit.committedDate,
          })),
      )
      .filter(commit => commit.message.trim().length > 0)
      .sort((a, b) => dayjs(b.date).unix() - dayjs(a.date).unix())[0] ?? null
  )
}

export const getLatestCommit = async (
  username: string,
): Promise<LatestCommit | null> => {
  const token = getGithubToken()
  if (token) {
    try {
      const commit = await fetchGraphqlCommit(username, token)
      if (commit) return commit
    } catch (error) {
      console.warn('Failed to fetch latest GitHub commit via GraphQL', error)
    }
  }

  try {
    return await fetchAtomCommit(username)
  } catch (error) {
    console.warn('Failed to fetch latest GitHub commit via Atom', error)
    return null
  }
}
