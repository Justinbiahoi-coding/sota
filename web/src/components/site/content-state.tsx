import type { ReactNode } from "react"

export function ContentState({
  state,
  title,
  children,
  action,
}: {
  state: "loading" | "empty" | "error" | "success"
  title: string
  children?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="sota-state" data-state={state} role={state === "error" ? "alert" : "status"}>
      <p className="!text-[#0a0a0a] font-semibold">{title}</p>
      {children && <p>{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
