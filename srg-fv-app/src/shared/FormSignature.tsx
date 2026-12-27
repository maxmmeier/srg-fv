import InputLabel from '@mui/material/InputLabel';
import { useTranslation } from 'react-i18next';
import SignatureCanvas from 'react-signature-canvas';
import ClearIcon from '@mui/icons-material/Clear';
import { useCallback, useEffect, useRef } from 'react';
import { useContainerDimensions } from '../features/apply/WrapperDimensions';
import { Button } from './buttons/Button';
import Box from '@mui/material/Box';
import { ControllerFieldState } from 'react-hook-form';
import FormHelperText from '@mui/material/FormHelperText';

type Props = Readonly<{
  fieldName: string;
  fieldState: ControllerFieldState;
  setValue: (value: string) => void;
}>;

type Strokes = ReturnType<SignatureCanvas['toData']>;

type Drawing = {
  strokes: Strokes;
  width: number;
  height: number;
};

export function FormSignature({ fieldName, fieldState, setValue }: Props) {
  const { t } = useTranslation();
  const canvasWrapper = useRef(null);
  const signatureCanvas = useRef<SignatureCanvas>(null);
  const dimensions = useContainerDimensions(canvasWrapper);
  // The strokes as they were drawn and the canvas size at that time
  const drawing = useRef<Drawing | null>(null);

  const saveImage = () => {
    setValue(
      signatureCanvas.current?.getCanvas().toDataURL('image/jpeg') ?? '',
    );
  };

  // Changing its size (e.g. by rotating the phone) empties a canvas and makes
  // it transparent, which is black in a JPEG. So fill it and redraw the strokes.
  useEffect(() => {
    const canvas = signatureCanvas.current;
    if (!canvas || !dimensions.width || !dimensions.height) return;

    canvas.clear();
    if (!drawing.current) return;

    const { strokes, width, height } = drawing.current;
    const scale = Math.min(
      dimensions.width / width,
      dimensions.height / height,
    );
    canvas.fromData(
      strokes.map((stroke) =>
        stroke.map((point) => ({
          ...point,
          x: point.x * scale,
          y: point.y * scale,
        })),
      ) as Strokes,
    );
    saveImage();
  }, [dimensions.width, dimensions.height]);

  const handleEnd = () => {
    if (!signatureCanvas.current) return;

    drawing.current = {
      strokes: signatureCanvas.current.toData(),
      ...dimensions,
    };
    saveImage();
  };

  const handleClear = useCallback(() => {
    signatureCanvas.current?.clear();
    drawing.current = null;
    setValue('');
  }, []);

  return (
    <>
      <InputLabel>{t(fieldName)}</InputLabel>

      <Box
        ref={canvasWrapper}
        sx={{
          position: 'relative',
          border: '1px solid #dee2e6',
          height: '10vh',
        }}>
        <SignatureCanvas
          ref={signatureCanvas}
          backgroundColor='rgb(255,255,255)'
          canvasProps={{
            width: dimensions.width,
            height: dimensions.height,
          }}
          onEnd={handleEnd}></SignatureCanvas>
        <Button
          onClick={handleClear}
          variant='contained'
          color='primary'
          sx={{ position: 'absolute', top: 1, right: 1 }}>
          <ClearIcon />
        </Button>
      </Box>
      {fieldState.error ? (
        <FormHelperText error>{fieldState.error.message}</FormHelperText>
      ) : (
        <></>
      )}
    </>
  );
}
