from tata_letak import pilih
s = {"disetujui": ["A"], "riwayat": [{"video": "x0", "layout": "A"}]}
assert pilih("x1", s) == "A" and s["riwayat"][-1].get("terpaksa")  # hanya A disetujui: terpaksa berulang
s["disetujui"] = ["A", "B", "C"]
seq = [pilih(f"v{i}", s) for i in range(7)]
assert all(a != b for a, b in zip(["A"] + seq, seq)), seq
assert pilih("v3", s) == seq[3]  # idempoten
s2 = {"disetujui": ["A", "C"], "riwayat": [{"video": "z", "layout": "C"}]}
assert pilih("z1", s2) == "A" and pilih("z2", s2) == "C"
print("OK tata_letak", seq)
