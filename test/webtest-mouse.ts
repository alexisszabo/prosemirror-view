import {doc, p} from "prosemirror-test-builder"
import {EditorView} from "prosemirror-view"
import ist from "ist"
import {tempEditor} from "./view.js"

function mouse(view: EditorView, type: string, pos: number, dx = 0) {
  let {left, top, bottom} = view.coordsAtPos(pos)
  view.dom.querySelector("p")!.dispatchEvent(new MouseEvent(type, {
    bubbles: true, cancelable: true, buttons: type == "mouseup" ? 0 : 1,
    clientX: Math.round(left) + dx, clientY: (top + bottom) / 2
  }))
}

describe("Mouse clicks", () => {
  it("runs click handlers on mouseup over unselected text", () => {
    let calls: string[] = []
    let view = tempEditor({
      doc: doc(p("hello")),
      handleClickOn() { calls.push("node") },
      handleClick(_, pos) { calls.push("click " + pos) },
      handleDoubleClick() { calls.push("double") },
      handleTripleClick() { calls.push("triple") }
    })
    mouse(view, "mousedown", 3)
    ist(calls.length, 0)
    mouse(view, "mouseup", 3)
    ist(calls.join(), "node,click 3")
    for (let i = 0; i < 2; i++) {
      mouse(view, "mousedown", 3)
      mouse(view, "mouseup", 3)
    }
    ist(calls.join(), "node,click 3,double,triple")
  })

  it("preserves a short drag selection without firing a click", () => {
    let clicks = 0
    let view = tempEditor({doc: doc(p("hello")), handleClick() { clicks++ }})
    view.dom.style.font = "10px monospace"
    ist(view.coordsAtPos(3).left - view.coordsAtPos(2).left < 8)
    mouse(view, "mousedown", 2)
    mouse(view, "mousemove", 3)
    mouse(view, "mouseup", 3)
    ist(view.state.selection.anchor, 2)
    ist(view.state.selection.head, 3)
    ist(clicks, 0)
  })

  it("distinguishes a slight wobble from a drag past the end of the text", () => {
    for (let dx of [1, 12]) {
      let clicks = 0
      let view = tempEditor({doc: doc(p("hello")), handleClick() { clicks++ }})
      mouse(view, "mousedown", 6)
      mouse(view, "mousemove", 6, dx)
      mouse(view, "mouseup", 6, dx)
      ist(clicks, dx == 1 ? 1 : 0)
    }
  })

  it("lets a click handler keep the existing selection", () => {
    let view = tempEditor({doc: doc(p("h<a>ell<b>o")), handleClick() { return true }})
    view.focus()
    mouse(view, "mousedown", 3)
    mouse(view, "mouseup", 3)
    ist(view.state.selection.from, 2)
    ist(view.state.selection.to, 5)
  })
})
