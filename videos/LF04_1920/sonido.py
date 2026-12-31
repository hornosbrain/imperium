"""Mezcla voz + música + efectos → audio/mezcla.wav (−14 LUFS). Tiempos de lineas.json."""
import json, re, subprocess, pathlib

D = pathlib.Path(__file__).parent
S = D / 'audio' / 'son'
L = {l['id']: l for l in json.loads((D / 'lineas.json').read_text(encoding='utf8'))}
ult = list(L.values())[-1]
FIN = ult['t0'] + ult['dur']
NEGRO, TOTAL = FIN + 0.35, FIN + 12  # igual que Video.tsx
T = lambda i, off=0.0: L[i]['t0'] + off


def medir(f, filtro, patron):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(f), '-af', filtro, '-f', 'null', '-'], capture_output=True, text=True, errors='replace')
    return float(re.findall(patron, r.stderr)[-1])


lufs = lambda f: medir(f, 'ebur128', r'I:\s+(-?[\d.]+) LUFS')
pico = lambda f: medir(f, 'volumedetect', r'max_volume: (-?[\d.]+) dB')

# efectos: (archivo, segundo, pico dBFS, recorte en s o None, tono)
FX = [('moneda', 0.0, -10), ('golpes', T('S0_06', -1.05), -9)]
for i, off in [('S0_02', 0), ('S5_11', 0), ('S8_11', 0), ('S9_09', 0), ('S9_11', 0)]:
    FX.append(('impacto_grave_suave', T(i, off - 0.05), -11))
for i in ['S1_00', 'S2_00', 'S3_00', 'S4_00', 'S5_00', 'S6_00', 'S7_00', 'S8_00', 'S9_00']:
    FX.append(('whoosh_suave', T(i, -0.45), -15))
FX += [('campanilla', T('S1_02', -0.4), -14), ('campanilla', T('S6_10', -1.0), -14),
       ('radio', T('S2_03', -0.9), -15), ('grifo', T('S5_13', -0.8), -18, 3.0), ('puno', T('S6_00', -0.55), -9),
       ('telefono', T('S5_07', -1.15), -13), ('telefono', T('S8_02', -1.15), -14),
       ('teletipo', T('S5_05', -0.1), -20), ('teletipo', T('S5_07', 7.9), -20, 7.0), ('teletipo', T('S5_10', 2.0), -20),
       ('latido', T('S5_11', -2.2), -13), ('lata', NEGRO + 0.05, -8),
       ('lapiz_escribe', T('S0_03', 0.3), -18), ('lapiz_escribe', T('S3_01', 1.9), -18), ('lapiz_escribe', T('S9_12', 0.2), -18)]
for t in [T('S3_10', -0.9), T('S9_17', -0.9)]:  # el mismo doble golpe de lápiz las dos veces
    FX += [('bloque_madera', t, -12, None, 1.35), ('bloque_madera', t + 0.28, -13, None, 1.35)]
# un pop por rótulo, cambiando el tono
rot = re.findall(r"\['(S\d_\d\d)', ([\d.]+), [\d.]+,", (D.parent.parent / 'src/lf04/Plan.tsx').read_text(encoding='utf8'))
assert len(rot) > 15
FX += [('pop_suave_1', T(i, float(o)), -17, None, [1.0, 1.12, 0.92][n % 3]) for n, (i, o) in enumerate(rot)]

# música: (archivo, desde, hasta, dB respecto a −29 LUFS)
MUS = [('mus_ny', 0, T('S2_00', 0.5), 0), ('mus_ny', T('S2_00', -0.5), T('S4_00'), 0), ('mus_tension', T('S4_00', -1.5), T('S5_05'), 0),
       ('mus_tension', T('S5_05', -1.5), T('S6_00'), -5), ('mus_ny', T('S6_00', -1.0), T('S7_00'), -1),
       ('mus_triste', T('S7_00', -1.0), T('S8_11', -0.8), 0), ('mus_triste', T('S8_12'), NEGRO, 0),
       ('mus_triste', NEGRO + 1.6, TOTAL, 3)]

entradas, filtros, pistas = [], [], []


def entrada(f, bucle=False):
    n = entradas.count('-i')
    entradas.extend((['-stream_loop', '-1'] if bucle else []) + ['-i', str(f)])
    return n


n = entrada(D / 'audio' / 'voz_corrida.wav')
filtros.append(f'[{n}]aresample=48000,aformat=channel_layouts=stereo[voz]')
pistas.append('[voz]')
niveles = {}
for k, (nom, a, b, g) in enumerate(MUS):
    f = S / f'{nom}.mp3'
    niveles.setdefault(nom, -29 - lufs(f))
    n = entrada(f, True)
    d = b - a
    filtros.append(f'[{n}]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{d:.2f},volume={niveles[nom] + g:.1f}dB,'
                   f'afade=t=in:d=1,afade=t=out:st={d - 1.5:.2f}:d=1.5,adelay={int(a * 1000)}:all=1[m{k}]')
    pistas.append(f'[m{k}]')
picos = {}
for k, (nom, t, db, *resto) in enumerate(FX):
    f = S / f'{nom}.mp3'
    picos.setdefault(nom, pico(f))
    largo, tono = (resto + [None, None])[:2]
    n = entrada(f)
    c = f'[{n}]aresample=48000,aformat=channel_layouts=stereo,volume={db - picos[nom]:.1f}dB'
    if tono and tono != 1.0:
        c += f',asetrate={int(48000 * tono)},aresample=48000'
    if largo:
        c += f',atrim=0:{largo},afade=t=out:st={largo - 0.5}:d=0.5'
    filtros.append(c + f',adelay={max(0, int(t * 1000))}:all=1[f{k}]')
    pistas.append(f'[f{k}]')
filtros.append(''.join(pistas) + f'amix=inputs={len(pistas)}:normalize=0:duration=longest,apad,atrim=0:{TOTAL:.3f}[mix]')
(D / 'audio' / 'filtro.txt').write_text(';'.join(filtros), encoding='utf8')
bruto = D / 'audio' / 'mezcla_bruta.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *entradas, '-/filter_complex', str(D / 'audio' / 'filtro.txt'), '-map', '[mix]', '-c:a', 'pcm_f32le', str(bruto)], check=True)
ganancia = -14 - lufs(bruto)
fin = D / 'audio' / 'mezcla.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(bruto), '-af', f'volume={ganancia:.2f}dB,alimiter=limit=0.84:level=false', '-ar', '48000', str(fin)], check=True)
print('entradas', len(pistas), 'ganancia', round(ganancia, 2), 'LUFS', lufs(fin), 'pico', pico(fin))
