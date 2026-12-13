"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import type { LopTuyenSinh } from "@/lib/data";
import { monTheoTenLop, MON_ORDER, TEN_NGAN_MON, type MonHoc } from "@/lib/mon";
import { LopCard } from "@/components/LopCard";

// Nút lọc (môn / khối) — cùng 1 kiểu pill; `tat` = không có lớp → mờ, không bấm được.
function NutLoc({
  dangChon,
  tat,
  onClick,
  children,
}: {
  dangChon: boolean;
  tat?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={tat}
      aria-pressed={dangChon}
      onClick={onClick}
      className={clsx(
        "rounded-full px-2.5 py-1.5 text-sm font-semibold transition-colors sm:px-4",
        dangChon
          ? "bg-ink text-white"
          : !tat
            ? "border border-ink/20 text-ink hover:bg-ink/5"
            : "cursor-not-allowed border border-dashed border-ink/15 text-slate-soft/50"
      )}
    >
      {children}
    </button>
  );
}

export function LopCapHocCarousel({
  lopList,
  khoiList,
}: {
  lopList: LopTuyenSinh[];
  khoiList: string[];
}) {
  const coNhieuKhoi = khoiList.length > 1;

  // Môn đang có lớp (trong phạm vi khối của trang), theo MON_ORDER. Chỉ 1 môn → ẩn hàng lọc môn.
  const monCoLop = useMemo(() => {
    const set = new Set(lopList.map((lop) => lop.mon ?? monTheoTenLop(lop.ten_lop)));
    return [...set].sort((a, b) => MON_ORDER[a] - MON_ORDER[b]);
  }, [lopList]);
  const coNhieuMon = monCoLop.length > 1;

  const [monChon, setMonChon] = useState<MonHoc>(monCoLop[0] ?? "Toán");
  const lopTheoMon = useMemo(
    () => lopList.filter((lop) => (lop.mon ?? monTheoTenLop(lop.ten_lop)) === monChon),
    [lopList, monChon]
  );

  // Khối có lớp CỦA MÔN đang chọn — khối khác bị mờ.
  const khoiCoLop = useMemo(() => {
    const set = new Set(lopTheoMon.map((lop) => lop.khoi));
    return khoiList.filter((k) => set.has(k));
  }, [lopTheoMon, khoiList]);

  const [khoiChon, setKhoiChon] = useState(khoiCoLop[0] ?? khoiList[0]);
  const trackRef = useRef<HTMLDivElement>(null);

  // Đổi môn: giữ khối đang xem nếu môn mới có lớp ở khối đó, không thì nhảy về khối đầu tiên có lớp.
  function chonMon(mon: MonHoc) {
    setMonChon(mon);
    if (!coNhieuKhoi) return;
    const khoiCuaMon = new Set(
      lopList.filter((lop) => (lop.mon ?? monTheoTenLop(lop.ten_lop)) === mon).map((lop) => lop.khoi)
    );
    if (!khoiCuaMon.has(khoiChon)) {
      const dau = khoiList.find((k) => khoiCuaMon.has(k));
      if (dau) setKhoiChon(dau);
    }
  }

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
  }, [khoiChon, monChon]);

  function scrollBy(dir: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 20 : 340;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  // Route riêng 1 khối (/khoi-3, /khoi-7...) — không cần lọc khối, lopList đã đúng khối đó rồi.
  const lopDangXem = coNhieuKhoi ? lopTheoMon.filter((lop) => lop.khoi === khoiChon) : lopTheoMon;
  const khoiDangXem = coNhieuKhoi ? khoiChon : khoiList[0];
  const tenMonTrongCau = coNhieuMon ? ` ${monChon}` : "";

  return (
    <div>
      {coNhieuMon && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <span className="hidden text-xs font-semibold uppercase tracking-wide text-gold sm:mr-1 sm:inline">Môn</span>
          {monCoLop.map((mon) => (
            <NutLoc key={mon} dangChon={mon === monChon} onClick={() => chonMon(mon)}>
              {TEN_NGAN_MON[mon]}
            </NutLoc>
          ))}
        </div>
      )}

      {coNhieuKhoi && (
        <div className={clsx("flex flex-wrap items-center justify-center gap-1.5 sm:gap-2", coNhieuMon && "mt-3")}>
          {coNhieuMon && (
            <span className="hidden text-xs font-semibold uppercase tracking-wide text-gold sm:mr-1 sm:inline">Khối</span>
          )}
          {khoiList.map((k) => (
            <NutLoc key={k} dangChon={k === khoiChon} tat={!khoiCoLop.includes(k)} onClick={() => setKhoiChon(k)}>
              Khối {k}
            </NutLoc>
          ))}
        </div>
      )}

      {lopDangXem.length === 0 ? (
        <p className="mx-auto mt-6 max-w-md text-center text-sm text-slate-soft">
          Khối {khoiDangXem} đang mở lớp mới —{" "}
          <a href="#dang-ky" className="font-semibold text-ink hover:text-gold">
            để lại thông tin bên dưới
          </a>{" "}
          để BK xếp lịch test.
        </p>
      ) : (
        <>
          <p className={clsx("text-center text-sm text-slate-soft", (coNhieuKhoi || coNhieuMon) && "mt-4")}>
            {coNhieuKhoi ? (
              <>
                Đang có{" "}
                <span className="font-semibold text-ink">
                  {lopDangXem.length} lớp{tenMonTrongCau} khối {khoiChon}
                </span>
                .
              </>
            ) : (
              <>
                Trung tâm hiện tại đang có{" "}
                <span className="font-semibold text-ink">
                  {lopDangXem.length} lớp{tenMonTrongCau} {khoiDangXem}
                </span>
                .
              </>
            )}
          </p>
          <div className="relative mt-4">
            <div
              ref={trackRef}
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4"
            >
              {lopDangXem.map((lop) => (
                <LopCard key={lop.id} lop={lop} className="w-[82%] shrink-0 snap-start sm:w-[380px]" />
              ))}
            </div>

            {lopDangXem.length > 1 && (
              <div className="mt-2 flex justify-center gap-3">
                <button
                  type="button"
                  aria-label="Lớp trước"
                  onClick={() => scrollBy(-1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink hover:bg-ink/5"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Lớp tiếp theo"
                  onClick={() => scrollBy(1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink hover:bg-ink/5"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
