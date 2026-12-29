import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig } from "remotion";
import { PIECES } from "./scenes.js";

const Piece = ({ id }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const piece = PIECES[id];
  // Frame 0 is the finished picture, then the loop runs round to it again.
  const t = (frame / fps + piece.start) % piece.d;
  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1280 720"
        width="100%"
        height="100%"
        fontFamily="Inter, system-ui, sans-serif"
        dangerouslySetInnerHTML={{ __html: piece.f(t) }}
      />
    </AbsoluteFill>
  );
};

const Root = () =>
  Object.entries(PIECES).map(([id, piece]) => (
    <Composition
      key={id}
      id={id}
      component={Piece}
      defaultProps={{ id }}
      width={1280}
      height={720}
      fps={30}
      durationInFrames={piece.d * 30}
    />
  ));

registerRoot(Root);
