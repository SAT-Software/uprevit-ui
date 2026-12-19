"use client";

import { EditorState } from "@/types/editor";
import { ToolbarAction } from "@/types/toolbar";
import {
  CalloutMarkerEditor,
  CaptionFrameMarkerEditor,
  FreehandMarkerEditor,
  LinearMarkerEditor,
  MarkerBaseEditor,
  PolygonMarkerEditor,
  ShapeMarkerEditor,
  ShapeOutlineMarkerEditor,
  TextMarkerEditor,
} from "@markerjs/markerjs3";
import {
  RedoIcon,
  ScanIcon,
  UndoIcon,
  ZoomInAreaIcon,
  ZoomOutAreaIcon,
} from "@hugeicons/core-free-icons";
import ToolbarActionButton from "./toolbar/ToolbarActionButton";
import FillPanel from "./toolbox/FillPanel";
import FontPanel from "./toolbox/FontPanel";
import NotesPanel from "./toolbox/NotesPanel";
import OpacityPanel from "./toolbox/OpacityPanel";
import StrokePanel from "./toolbox/StrokePanel";
import { ButtonGroup } from "@uprevit/ui/components/ui/button-group";

type Props = {
  editorState: EditorState;
  variant?: "ghost" | "outline" | "secondary";
  markerEditor: MarkerBaseEditor | null;
  onAction: (action: ToolbarAction) => void;
  onMarkerChange?: () => void;
} & React.ComponentProps<"div">;

const EditorToolbox = ({
  editorState,
  variant = "ghost",
  markerEditor,
  onAction,
  onMarkerChange,
  ...props
}: Props) => {
  const canEditOpacity = (
    editor: MarkerBaseEditor | null,
  ): editor is MarkerBaseEditor => {
    if (editor === null) {
      return false;
    }

    return editor.is(MarkerBaseEditor);
  };

  const canEditStroke = (
    editor: MarkerBaseEditor | null,
  ): editor is MarkerBaseEditor => {
    if (editor === null) {
      return false;
    }

    return (
      editor.is(ShapeOutlineMarkerEditor) ||
      editor.is(LinearMarkerEditor) ||
      editor.is(CalloutMarkerEditor) ||
      editor.is(FreehandMarkerEditor) ||
      editor.is(PolygonMarkerEditor) ||
      editor.is(CaptionFrameMarkerEditor)
    );
  };

  const canEditFill = (
    editor: MarkerBaseEditor | null,
  ): editor is MarkerBaseEditor => {
    if (editor === null) {
      return false;
    }

    return (
      editor.is(ShapeMarkerEditor) ||
      editor.is(CaptionFrameMarkerEditor) ||
      editor.is(CalloutMarkerEditor) ||
      editor.is(PolygonMarkerEditor)
    );
  };

  const canEditFont = (
    editor: MarkerBaseEditor | null,
  ): editor is TextMarkerEditor => {
    if (editor === null) {
      return false;
    }

    return editor.is(TextMarkerEditor);
  };

  const canEditNotes = (
    editor: MarkerBaseEditor | null,
  ): editor is MarkerBaseEditor => {
    if (editor === null) {
      return false;
    }

    return editor.is(MarkerBaseEditor);
  };

  return (
    <div
      className="flex h-10 shrink-0 items-center justify-between gap-1 border-t border-separator bg-background px-3"
      {...props}
    >
      <ButtonGroup>
        <ToolbarActionButton
          icon={UndoIcon}
          title="Undo"
          variant={variant}
          action="undo"
          onAction={onAction}
          disabled={!editorState.canUndo}
        />
        <ToolbarActionButton
          icon={RedoIcon}
          title="Redo"
          variant={variant}
          className="hidden sm:inline-flex"
          action="redo"
          onAction={onAction}
          disabled={!editorState.canRedo}
        />
      </ButtonGroup>

      <div className="flex items-center gap-1">
        {canEditFont(markerEditor) && (
          <FontPanel
            markerEditor={markerEditor}
            variant={variant}
            onMarkerChange={onMarkerChange}
          />
        )}
        {canEditStroke(markerEditor) && (
          <StrokePanel
            markerEditor={markerEditor}
            variant={variant}
            hasFill={canEditFill(markerEditor)}
            onMarkerChange={onMarkerChange}
          />
        )}
        {canEditFill(markerEditor) && (
          <FillPanel
            markerEditor={markerEditor}
            variant={variant}
            hasStroke={canEditStroke(markerEditor)}
            onMarkerChange={onMarkerChange}
          />
        )}
        {canEditOpacity(markerEditor) && (
          <OpacityPanel
            markerEditor={markerEditor}
            variant={variant}
            canEditFill={canEditFill(markerEditor)}
            canEditStroke={canEditStroke(markerEditor)}
            onMarkerChange={onMarkerChange}
          />
        )}
        {canEditNotes(markerEditor) && (
          <NotesPanel
            markerEditor={markerEditor}
            variant={variant}
            onMarkerChange={onMarkerChange}
          />
        )}
      </div>

      <ButtonGroup>
        <ToolbarActionButton
          icon={ZoomOutAreaIcon}
          title="Zoom out"
          variant={variant}
          action="zoom-out"
          onAction={onAction}
        />
        <ToolbarActionButton
          icon={ScanIcon}
          title="Reset zoom"
          variant={variant}
          className="hidden sm:inline-flex"
          action="zoom-reset"
          onAction={onAction}
        />
        <ToolbarActionButton
          icon={ZoomInAreaIcon}
          title="Zoom in"
          variant={variant}
          action="zoom-in"
          onAction={onAction}
        />
      </ButtonGroup>
    </div>
  );
};

export default EditorToolbox;
