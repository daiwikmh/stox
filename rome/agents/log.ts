const RESET  = "\x1b[0m"
const CYAN   = "\x1b[36m"
const GREEN  = "\x1b[32m"
const YELLOW = "\x1b[33m"
const RED    = "\x1b[31m"
const DIM    = "\x1b[2m"
const BOLD   = "\x1b[1m"

function ts() {
  return new Date().toISOString().replace("T", " ").slice(0, 19)
}

export const log = {
  info:  (msg: string) => console.log(`${DIM}${ts()}${RESET} ${CYAN}INF${RESET} ${msg}`),
  ok:    (msg: string) => console.log(`${DIM}${ts()}${RESET} ${GREEN}${BOLD}OK ${RESET} ${msg}`),
  warn:  (msg: string) => console.log(`${DIM}${ts()}${RESET} ${YELLOW}WRN${RESET} ${msg}`),
  err:   (msg: string) => console.log(`${DIM}${ts()}${RESET} ${RED}ERR${RESET} ${msg}`),
  trade: (msg: string) => console.log(`${DIM}${ts()}${RESET} ${GREEN}${BOLD}TRD${RESET} ${msg}`),
  hold:  (msg: string) => console.log(`${DIM}${ts()}${RESET} ${DIM}HLD${RESET} ${msg}`),
}
