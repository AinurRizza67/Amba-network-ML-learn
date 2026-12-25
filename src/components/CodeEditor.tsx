import { autocompletion, completeFromList, type Completion } from '@codemirror/autocomplete';
import { indentWithTab } from '@codemirror/commands';
import { python, pythonLanguage } from '@codemirror/lang-python';
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { lintGutter, setDiagnostics, type Diagnostic } from '@codemirror/lint';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { basicSetup } from 'codemirror';
import { useEffect, useRef } from 'react';
import { MAX_CODE_LENGTH } from '../state/progress';

export interface Marker {
  readonly line: number;
  readonly message: string;
  readonly severity: 'error' | 'warning';
}

interface Props {
  readonly value: string;
  readonly cursor: number;
  readonly label: string;
  readonly describedBy: string;
  readonly markers: readonly Marker[];
  readonly onChange: (code: string, cursor: number) => void;
  readonly onRun: () => void;
}

const words = (type: string, list: string): Completion[] =>
  list.split(' ').map((label) => ({ label, type }));

const completions = completeFromList([
  ...words('module', 'numpy pandas torch sklearn xgboost lightgbm matplotlib transformers sentence_transformers joblib'),
  ...words('class', 'KNeighborsClassifier DecisionTreeClassifier RandomForestClassifier LogisticRegression LinearRegression StandardScaler KMeans PCA XGBClassifier LGBMClassifier SentenceTransformer AutoTokenizer DataFrame'),
  ...words('function', 'train_test_split cross_val_score make_pipeline nn.Sequential nn.Linear nn.ReLU nn.Sigmoid nn.Softmax nn.Dropout nn.MSELoss nn.BCELoss nn.CrossEntropyLoss torch.tensor torch.randn torch.zeros torch.sigmoid torch.softmax torch.optim.SGD torch.optim.Adam np.array np.mean np.sum np.dot np.sqrt np.exp np.linalg.norm np.argmax'),
]);

const colors = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--sky)', fontWeight: '600' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--signal)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--signal)' },
  { tag: tags.function(tags.variableName), color: 'var(--neon)' },
  { tag: tags.definition(tags.variableName), color: 'var(--white)' },
  { tag: tags.className, color: 'var(--sky)' },
  { tag: tags.comment, color: 'var(--silver)' },
  { tag: tags.operator, color: 'var(--silver)' },
]);

const theme = EditorView.theme(
  {
    '&': { height: '100%', color: 'var(--white)', backgroundColor: 'transparent', fontSize: '0.9375rem' },
    '.cm-scroller': { fontFamily: '"IBM Plex Mono", monospace', lineHeight: '1.6' },
    '.cm-content': { caretColor: 'var(--signal)', paddingBlock: '10px' },
    '.cm-cursor': { borderLeftColor: 'var(--signal)', borderLeftWidth: '2px' },
    '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--silver)', border: 'none' },
    '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'color-mix(in srgb, var(--raised) 45%, transparent)' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'var(--fill) !important' },
    '.cm-tooltip': { backgroundColor: 'var(--deep)', border: '1px solid var(--main)', color: 'var(--white)' },
    '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'var(--fill)' },
    '.cm-matchingBracket': { backgroundColor: 'var(--fill) !important', color: 'var(--white)' },
    '.cm-panels': { backgroundColor: 'var(--deep)', color: 'var(--white)' },
  },
  { dark: true },
);

export function CodeEditor(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const latest = useRef(props);

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    if (!host.current) return undefined;
    const { value, cursor, label, describedBy } = latest.current;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        selection: { anchor: Math.min(cursor, value.length) },
        extensions: [
          keymap.of([
            {
              key: 'Mod-Enter',
              run: () => {
                latest.current.onRun();
                return true;
              },
            },
            indentWithTab,
          ]),
          basicSetup,
          python(),
          pythonLanguage.data.of({ autocomplete: completions }),
          autocompletion(),
          indentUnit.of('    '),
          lintGutter(),
          syntaxHighlighting(colors),
          theme,
          EditorState.changeFilter.of((change) => change.newDoc.length <= MAX_CODE_LENGTH),
          EditorView.contentAttributes.of({ 'aria-label': label, 'aria-describedby': describedBy }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged && !update.selectionSet) return;
            const position = update.state.selection.main.head;
            latest.current.onChange(update.state.doc.toString(), position);
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, [props.label, props.describedBy]);

  useEffect(() => {
    const editor = view.current;
    if (!editor || editor.state.doc.toString() === props.value) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: props.value },
      selection: { anchor: 0 },
    });
  }, [props.value]);

  useEffect(() => {
    const editor = view.current;
    if (!editor) return;
    const { doc } = editor.state;
    const diagnostics: Diagnostic[] = props.markers
      .filter((marker) => marker.line >= 1 && marker.line <= doc.lines)
      .map((marker) => {
        const line = doc.line(marker.line);
        const from = line.from + (line.text.length - line.text.trimStart().length);
        return { from, to: line.to, severity: marker.severity, message: marker.message };
      });
    editor.dispatch(setDiagnostics(editor.state, diagnostics));
  }, [props.markers, props.value]);

  return <div ref={host} className="editor" />;
}
