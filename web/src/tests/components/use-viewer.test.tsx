import { useViewer } from "@/components/community/use-viewer"
// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type Listener = (event: string, session: unknown) => void

const { auth, me } = vi.hoisted(() => ({
  me: vi.fn(),
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    unsubscribe: vi.fn(),
    listener: (() => {}) as Listener,
  },
}))

vi.mock("@/lib/api/client", () => ({ api: { me: { get: me } } }))
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ auth }) }))

function Who() {
  const viewer = useViewer()
  return (
    <p>
      {viewer.status === "member"
        ? `member ${viewer.id} ${viewer.name ?? "(no name)"}`
        : viewer.status}
    </p>
  )
}

beforeEach(() => {
  auth.onAuthStateChange.mockImplementation((listener: Listener) => {
    auth.listener = listener
    return { data: { subscription: { unsubscribe: auth.unsubscribe } } }
  })
})

afterEach(() => {
  cleanup()
  vi.resetAllMocks()
})

describe("useViewer", () => {
  it("is a guest without a session, and when the session cannot be read", async () => {
    auth.getSession.mockResolvedValueOnce({ data: { session: null } })
    const { unmount } = render(<Who />)
    expect(screen.getByText("checking")).toBeInTheDocument()
    expect(await screen.findByText("guest")).toBeInTheDocument()
    expect(me).not.toHaveBeenCalled()
    unmount()
    expect(auth.unsubscribe).toHaveBeenCalledTimes(1)

    auth.getSession.mockRejectedValueOnce(new Error("storage blocked"))
    render(<Who />)
    expect(await screen.findByText("guest")).toBeInTheDocument()
  })

  it("is a member as soon as there is a session, then learns the name entries are signed with", async () => {
    let answer: (value: unknown) => void = () => {}
    auth.getSession.mockResolvedValue({ data: { session: { user: { id: "u-1" } } } })
    me.mockReturnValue(
      new Promise((resolve) => {
        answer = resolve
      })
    )
    render(<Who />)
    expect(await screen.findByText("member u-1 (no name)")).toBeInTheDocument()
    await act(async () => answer({ data: { id: "u-1", display_name: "Minh Anh" } }))
    expect(screen.getByText("member u-1 Minh Anh")).toBeInTheDocument()
  })

  it("stays a member when the profile cannot be read", async () => {
    auth.getSession.mockResolvedValue({ data: { session: { user: { id: "u-1" } } } })
    me.mockRejectedValue(new Error("offline"))
    render(<Who />)
    expect(await screen.findByText("member u-1 (no name)")).toBeInTheDocument()
    await waitFor(() => expect(me).toHaveBeenCalledTimes(1))
    expect(screen.getByText("member u-1 (no name)")).toBeInTheDocument()
  })

  it("follows signing in and out, and ignores other session events", async () => {
    vi.useFakeTimers()
    auth.getSession.mockResolvedValue({ data: { session: null } })
    me.mockResolvedValue({ data: { id: "u-2", display_name: null } })
    render(<Who />)
    await act(async () => {
      await vi.runAllTimersAsync()
    })
    expect(screen.getByText("guest")).toBeInTheDocument()

    await act(async () => {
      auth.listener("TOKEN_REFRESHED", { user: { id: "u-2" } })
      await vi.runAllTimersAsync()
    })
    expect(screen.getByText("guest")).toBeInTheDocument()

    await act(async () => {
      auth.listener("SIGNED_IN", { user: { id: "u-2" } })
      await vi.runAllTimersAsync()
    })
    expect(screen.getByText("member u-2 (no name)")).toBeInTheDocument()

    await act(async () => {
      auth.listener("SIGNED_OUT", null)
      await vi.runAllTimersAsync()
    })
    expect(screen.getByText("guest")).toBeInTheDocument()
    vi.useRealTimers()
  })
})
