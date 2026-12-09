import { Schema } from "prosemirror-model"
import { EditorState } from "prosemirror-state"
import { EditorView as View1441 } from "view-1441"
import { EditorView as View1442 } from "prosemirror-view"
import "prosemirror-view/style/prosemirror.css"

const schema = new Schema({ nodes: {
  doc: { content: "paragraph+" },
  paragraph: { content: "text*", toDOM: () => ["p", 0] },
  text: {}
}})

function mount(EditorView, panel) {
  const doc = schema.node("doc", null, [
    schema.node("paragraph", null, schema.text("Click inside this text."))
  ])
  const [native, onNode, onClick] = panel.querySelectorAll("output")
  const view = new EditorView(panel.querySelector(".editor"), {
    state: EditorState.create({ doc }),
    handleClickOn() { onNode.value++; return false },
    handleClick() { onClick.value++; return false }
  })
  view.dom.addEventListener("click", () => native.value++)
}

mount(View1441, document.querySelector("#previous"))
mount(View1442, document.querySelector("#current"))
