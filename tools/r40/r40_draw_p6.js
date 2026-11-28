      // ═══════════ [R40 P6] 최종 아트팩 — 그리기(렌더 범위) ═══════════
      // 배경별 시인성: 어두운 배경에서 병종 뒤에 까는 옅은 빛 테두리(프레임마다 한 번 정한다 · 저사양 단계는 끔)
      const R40_MOB_GLOW = { col: "#e2e8f0", a: 0 };
      let r40MobGlow = null;
      const R40_HERO_GLOW = { col: "#f1f5f9", a: 0 };
      const r40FrameSetup = (g) => {
        const T = r40PlateTune(g);
        if (T && T[2] > 0 && g.quality.tier < 2) { R40_MOB_GLOW.a = T[2]; r40MobGlow = R40_MOB_GLOW; } else r40MobGlow = null;
      };
      // 주인공 빛 테두리 — 몸을 그리기 직전에 같은 자세의 번진 실루엣만 뒤에 깐다(주인공 그리기 코드는 그대로)
      const r40HeroRim = (g) => {
        const T = r40PlateTune(g);
        const HA = frameAssets.hero;
        const p = g.player;
        const P = p._poseLast;
        if (!T || !(T[1] > 0) || !HA || !P || p.downTimer > 0) return;
        flushLo();
        R40_HERO_GLOW.a = T[1];
        drawAssetActor(HA, HA.frames[P.name] ? P.name : "idle", p.x + p.facing * (P.dx || 0), p.z - p.y, p.facing, { sx: P.sx, sy: P.sy, rot: P.rot, lift: P.lift, glow: R40_HERO_GLOW, glowOnly: true });
        g.r40rimDrawn = (g.r40rimDrawn || 0) + 1;
      };
      // 조연 · 아군 · 오브젝트를 깊이 순서 목록에 끼운다
      const r40PushEnts = (g, entities, visL, visR) => {
        const SA = frameAssets.r40;
        if (!SA) return;
        const L = g.r40ents;
        if (L) for (let i = 0; i < L.length; i++) { const e = L[i]; if (e.x < visL - 140 || e.x > visR + 140 || !SA.props[e.art]) continue; entities.push({ z: e.z, k: "R4", o: e }); }
        const up = g.r40up;
        if (up && up.allies.length && SA.props.st07_uibyeong_a && SA.props.st07_gwakjaeu) for (let i = 0; i < up.allies.length; i++) { const a = up.allies[i]; if (a.x < visL - 140 || a.x > visR + 140) continue; entities.push({ z: a.z, k: "R4", o: a }); }
        const jt = g.r40jt;
        if (jt && SA.props.st08_jangtae && Math.abs(jt.x - g.cameraX - VIEW_W / 2) < VIEW_W) entities.push({ z: jt.z, k: "R4", o: jt });
      };
      const r40Seen = (g, A, pose) => { (g._assetSeen || (g._assetSeen = {}))[A.name + ":" + pose] = g.tick; };
      const drawR40Ent = (o, g) => {
        const SA = frameAssets.r40;
        if (!SA) return;
        if (o === g.r40jt) { // 장태 — 굴러간 각도만큼 4프레임을 돌린다(8살 바퀴라 11.25°마다 한 장)
          const A = SA.props.st08_jangtae;
          const fi = ((Math.floor(o.rot / (TAU / 32)) % 4) + 4) % 4 + 1;
          drawContactShadow(ctx, o.x, o.z, A.footW, 0);
          flushLo();
          drawAssetActor(A, "roll_" + fi, o.x, o.z, 1, { sx: 1, sy: 1, rot: 0, lift: Math.abs(o.vx) > 6 ? Math.abs(Math.sin(g.rtick * 0.9)) * 1.6 : 0 });
          r40Seen(g, A, "roll_" + fi);
          return;
        }
        if (o.role === "gwak" || o.role === "people") { // 의병 봉기(P3 목록) — 곽재우 · 백성
          const gw = o.role === "gwak";
          const A = gw ? SA.props.st07_gwakjaeu : SA.props.st07_uibyeong_a;
          const up = g.r40up;
          let pose = "idle", lift = 0, alpha = 1;
          if (o.down) { pose = "fall"; alpha = Math.max(0, 1 - Math.max(0, g.tick - o.down - 260) / 120); }
          else if (up && up.phase === 3) lift = Math.abs(Math.sin((g.rtick + o.i * 7) * 0.22)) * 9; // 만세
          else if (o.atk > 0) pose = "atk";
          else if (o.mv) { pose = o.mv >> 3 & 1 ? "walk" : "idle"; lift = Math.abs(Math.sin(o.mv * 0.4)) * 1.6; }
          if (alpha <= 0) return;
          if (pose !== "fall") drawContactShadow(ctx, o.x, o.z, A.footW, 0);
          flushLo();
          drawAssetActor(A, pose, o.x, o.z, o.dir < 0 ? -1 : 1, { sx: 1, sy: 1, rot: 0, lift, alpha });
          r40Seen(g, A, pose);
          if (gw) overlay.push((c) => drawTextSprite(c, "홍의장군 곽재우", o.x, o.z - A.topH - 12, "900 12px system-ui, sans-serif", 12, "#fecaca", "#090d16", 3));
          return;
        }
        const A = SA.props[o.art];
        if (!A) return;
        const pose = A.frames[o.pose] ? o.pose : Object.keys(A.frames)[0];
        const lying = pose === "fall" || pose === "fallen";
        if (!lying && o.a > 0.4) drawContactShadow(ctx, o.x, o.z, A.footW, 0);
        flushLo();
        drawAssetActor(A, pose, o.x, o.z - (o.y || 0), o.face < 0 ? -1 : 1, { sx: 1, sy: 1, rot: 0, lift: o.lift || 0, alpha: Math.max(0, Math.min(1, o.a)), flash: o.flash > 0 ? 0.7 * Math.min(1, o.flash / 6) : 0 });
        r40Seen(g, A, pose);
        if (o.name && o.a > 0.5) overlay.push((c) => drawTextSprite(c, o.name, o.x, o.z - A.topH - 10, "900 12px system-ui, sans-serif", 12, "#fde68a", "#090d16", 3));
        if (o.sayT > 0 && o.say) overlay.push((c) => drawTextSprite(c, "「" + o.say + "」", o.x, o.z - A.topH - 28, "900 12px system-ui, sans-serif", 12, "#f8fafc", "#090d16", 3));
      };
      // 원화의 한 부분(원본 좌표 사각형)만 그린다 — 개틀링 화염
      const drawR40Sub = (A, pose, sx0, sy0, sx1, sy1, x, yS, facing, dxS, dyS, alpha, add) => {
        const fr = A.frames[pose];
        if (!fr) return;
        const F = frameAssets.cam;
        const cr = A.crop && A.crop[pose] || { x: 0, y: 0, w: A.srcW, h: A.srcH };
        const X0 = Math.max(sx0, cr.x), Y0 = Math.max(sy0, cr.y), X1 = Math.min(sx1, cr.x + cr.w), Y1 = Math.min(sy1, cr.y + cr.h);
        if (X1 <= X0 || Y1 <= Y0) return;
        const kx = fr.width / cr.w, ky = fr.height / cr.h, k = A.k;
        screen.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
        screen.save();
        applyCam(screen, F);
        screen.translate(-F.camRX + x, yS);
        screen.scale(facing, 1);
        screen.imageSmoothingEnabled = true;
        screen.globalAlpha = alpha;
        if (add) screen.globalCompositeOperation = "lighter";
        screen.drawImage(fr, (X0 - cr.x) * kx, (Y0 - cr.y) * ky, (X1 - X0) * kx, (Y1 - Y0) * ky, (-A.anchorX + X0 + dxS) * k, (-A.groundY + Y0 + dyS) * k, (X1 - X0) * k, (Y1 - Y0) * k);
        screen.restore();
      };
      // 우금치 개틀링 진지(적 유닛 GATLING) — 사수와 모래주머니가 있는 idle 원화 위에, 쏘는 동안 fire1/fire2 의 총구 화염을 번갈아 얹는다
      const drawR40Gatling = (en, g, alpha, shk, yOff) => {
        const A = frameAssets.r40 && frameAssets.r40.props.st08_gatling;
        if (!A) return false;
        flushLo();
        const firing = en.uBusy > 0 && !(en.windupTimer > 0) && en.state === "ACTIVE";
        const kick = firing ? (g.rtick & 1 ? 1.6 : 0) : 0;
        drawAssetActor(A, "idle", en.x + shk - en.facing * kick, en.z - en.y + yOff, en.facing, { sx: 1, sy: 1, rot: 0, lift: 0, alpha, flash: en._wf && performance.now() - en._wf < R31_WF_MS ? 1 : en.flashTimer > 0 ? 0.6 * Math.min(1, en.flashTimer / 4) : 0 });
        r40Seen(g, A, "idle");
        if (firing) {
          const f = (g.tick >> 1) & 1 ? "fire2" : "fire1";
          // fire 원화의 총구(382, 263) → idle 원화의 총구(484, 222)
          drawR40Sub(A, f, 366, 150, 512, 350, en.x + shk, en.z - en.y + yOff, en.facing, 102, -41, alpha, false);
          drawR40Sub(A, f, 366, 150, 512, 350, en.x + shk, en.z - en.y + yOff, en.facing, 102, -41, alpha * 0.55, true);
          r40Seen(g, A, f);
          en._r40fire = g.tick;
        }
        en._assetFrame = firing ? "fire" : "idle";
        en._mobArt = "st08_gatling";
        return true;
      };
      // 자세 고르기 — 4자세 도보 최종 보스(idle / walk / slash / hit): 돌진 · 참격 · 화살/포격 지휘 = slash · 걷기 = idle ↔ walk
      const r40FootBossPose = (b, g) => {
        const o = { name: "idle", sx: 1, sy: 1, rot: 0, lift: 0 };
        const cmd = g.bossTele && g.bossTele.some((t) => t.fx === "arrows" || t.fx === "boom");
        if (b.dying || b.hitStun > 10 || b.stunT > 0) o.name = "hit";
        else if (b.charge) { o.name = "slash"; o.rot = 0.05; }
        else if (b.chargePending) { o.rot = -0.07; o.sy = 1.03; }
        else if (b.atkAnim > 0) { o.name = "slash"; const k = b.atkAnim / 20; o.sx = 1 + 0.03 * k; o.sy = 1 - 0.05 * k; }
        else if (b.windupTimer > 0) { o.rot = -0.05; o.sy = 1.03; }
        else if (cmd) o.name = "slash";
        else if (b.moving) bigWalk(o, b);
        else breathe(o, g.rtick, 0.05, 0.01);
        return o;
      };
      // 5자세 중간보스(idle / walk1 / walk2 / slash / hit): 총검 돌격 · 일제사격 · 포격 지휘 = slash(군도를 내리치는 신호)
      const r40OfficerPose = (en, g) => {
        const o = { name: "idle", sx: 1, sy: 1, rot: 0, lift: 0, dx: 0 };
        const firing = (en.curPat === "volley" || en.curPat === "bombard") && (en.windupTimer > 0 || en.uBusy > 0 || en.atkAnim > 0);
        if (en.state === "DYING" || en.state === "KNOCKDOWN") { o.name = "hit"; o.rot = -0.1; o.sy = 0.95; }
        else if (en.state === "SPAWN") o.name = "idle";
        else if (en.hitStun > 10) o.name = "hit";
        else if (en.charge) { o.name = "slash"; o.rot = 0.04; o.dx = 8; }
        else if (firing) { o.name = "slash"; o.sy = 1 + 8e-3 * Math.sin(g.rtick * 0.7); }
        else if (en.windupTimer > 0) { o.rot = -0.05; o.sy = 1.03; o.dx = -3; }
        else if (en.atkAnim > 0) { const k = en.atkAnim / 14; o.name = "slash"; o.rot = 0.05 * k; o.dx = 10 * k; }
        else if (en.moving) bigWalk(o, en);
        else breathe(o, g.rtick, 0.08, 0.012);
        return o;
      };
      // 이펙트(월드 좌표 오버레이) — 타격 섬광 · 총구 불꽃 · 폭발 · 탄착 · 신기전
      const drawR40Fx = (g, S) => {
        const SA = frameAssets.r40;
        if (!SA) return;
        const L = r40FxRef.current.L;
        for (let i = 0; i < L.length; i++) {
          const f = L[i];
          if (!f.on) continue;
          const FX = SA.fx[f.name];
          if (!FX) continue;
          const u = f.t / f.life;
          const s = f.sc + (f.sc1 - f.sc) * u;
          const a = u < 0.15 ? u / 0.15 : 1 - Math.pow((u - 0.15) / 0.85, 1.6);
          S.save();
          S.imageSmoothingEnabled = true;
          S.translate(f.x, f.z - f.y);
          if (f.rot) S.rotate(f.rot);
          S.scale(f.flip * s, s);
          if (f.mode === 1) S.globalCompositeOperation = "lighter";
          S.globalAlpha = Math.max(0, a);
          S.drawImage(FX.img, -FX.w / 2, -FX.h / 2, FX.w, FX.h);
          if (f.mode === 0) { S.globalCompositeOperation = "lighter"; S.globalAlpha = Math.max(0, a) * 0.45; S.drawImage(FX.img, -FX.w / 2, -FX.h / 2, FX.w, FX.h); }
          S.restore();
        }
        // 신기전(성물 · 화차): 날아가는 불화살을 로켓 원화로
        const A = g.r40arrows, RK = SA.fx.r40_singijeon_rocket;
        if (A && RK) for (let i = 0; i < A.length; i++) {
          const a = A[i];
          const T = a.target;
          const ang = T ? Math.atan2((T.z - (T.y || 0) - 48) - (a.z - a.y), T.x - a.x) : a.dir < 0 ? Math.PI : 0;
          S.save();
          S.imageSmoothingEnabled = true;
          S.translate(a.x, a.z - a.y);
          S.rotate(ang);
          S.drawImage(RK.img, -RK.w * 0.62, -RK.h / 2, RK.w, RK.h);
          S.globalCompositeOperation = "lighter";
          S.globalAlpha = 0.5;
          S.drawImage(RK.img, -RK.w * 0.62, -RK.h / 2, RK.w, RK.h);
          S.restore();
          g.r40rocketDrawn = (g.r40rocketDrawn || 0) + 1;
        }
      };
      // 주인공 검기(왕건 · 권율 · 전봉준) — 휘두르는 동안 몸 앞에 원화 검기를 3겹(먹 밑선 → 원화 → 가산 심지)으로.
      //  무기 등급(1~3)에 따라 크기 · 겹 수 · 색이 달라진다(R40_SLASH_TIER).
      const drawR40Slash = (g, S) => {
        const SA = frameAssets.r40;
        const p = g.player;
        const P = p._poseLast;
        const R = P && P.arc;
        if (!SA || !R || !(R.sw > 0) || p.attackTimer <= 0) return;
        const name = R40_SLASH_OF[R39_CUR_STAGE];
        const FX = name && SA.fx[name];
        if (!FX) return;
        const tier = Math.max(1, Math.min(3, g.stats.weaponTier || 1));
        const TT = R40_SLASH_TIER[tier];
        const fade = R.follow > 0 ? 1 - Math.pow(R.follow, 1.3) : Math.min(1, R.sw * 2.2);
        if (fade <= 0.03) return;
        const up = R.key === "atk2";
        const dir = p.facing;
        const sc = TT.sc * (R.fin ? 1.28 : 1);
        const cx = p.x + dir * (84 + 40 * R.sw), cy = p.z - p.y - 60 + (up ? -12 : 8) * R.sw; // 몸을 가리지 않게 몸 앞쪽에
        const rot = (up ? 0.55 - 1.05 * R.sw : -0.5 + 0.95 * R.sw) * dir;
        for (let pass = 0; pass < TT.n; pass++) {
          const lag = pass * 0.16;
          const al = fade * (pass === 0 ? 1 : 0.42 / pass);
          S.save();
          S.imageSmoothingEnabled = true;
          S.translate(cx - dir * lag * 60, cy);
          S.rotate(rot - dir * lag * 0.5);
          S.scale(dir * sc * (1 + pass * 0.08), (up ? -1 : 1) * sc * (1 + pass * 0.08));
          if (FX.dark && pass === 0) { S.globalAlpha = al * 0.55; S.drawImage(FX.dark, -FX.w / 2 - 1.5, -FX.h / 2 + 1.5, FX.w + 3, FX.h + 3); }
          S.globalAlpha = al;
          S.drawImage(FX.img, -FX.w / 2, -FX.h / 2, FX.w, FX.h);
          if (TT.add > 0) { S.globalCompositeOperation = "lighter"; S.globalAlpha = al * TT.add; S.drawImage(FX.img, -FX.w / 2, -FX.h / 2, FX.w, FX.h); }
          S.restore();
        }
        if (TT.glow && R.sw > 0.5) { S.save(); S.globalCompositeOperation = "lighter"; S.globalAlpha = fade * 0.5; S.drawImage(getGlowSprite(TT.glow), cx - 70 * sc, cy - 52 * sc, 140 * sc, 104 * sc); S.restore(); }
        g.r40slashDrawn = (g.r40slashDrawn || 0) + 1;
        (g._assetSeen || (g._assetSeen = {}))[name + ":t" + tier] = g.tick;
      };
