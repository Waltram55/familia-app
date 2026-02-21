import { useState, useRef, useEffect, useCallback } from "react";

const STORAGE_KEY = "familia_members";

const RELATIONSHIPS = ["Padre","Madre","Hijo","Hija","Abuelo","Abuela","Tío","Tía","Sobrino","Sobrina","Primo","Prima","Cónyuge","Pareja","Otro"];
const BLOOD_TYPES = ["A+","A-","B+","B-","AB+","AB-","O+","O-","No sé"];

const defaultMember = {
  id: null,
  nombre: "", apellido: "", apodo: "",
  fechaNacimiento: "", nacionalidad: "", dni: "",
  telefono: "", email: "", parentesco: "",
  grupoSanguineo: "", alergias: "", medicamentos: "",
  obra_social: "", nro_afiliado: "",
  direccion: "", ciudad: "", provincia: "", pais: "",
  compartirUbicacion: false, latitud: "", longitud: "",
  foto: null, dniFrontal: null, dniDorsal: null,
  notas: ""
};

function Avatar({ foto, nombre, size = 80 }) {
  const initials = nombre ? nombre.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase() : "?";
  return foto
    ? <img src={foto} alt={nombre} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "3px solid #c8a96e" }} />
    : (
      <div style={{
        width: size, height: size, borderRadius: "50%",
        background: "linear-gradient(135deg, #2a4a3a, #1a2e25)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: size * 0.35, fontWeight: "700", color: "#c8a96e",
        border: "3px solid #c8a96e", fontFamily: "'Playfair Display', serif"
      }}>{initials}</div>
    );
}

function PhotoUpload({ label, value, onChange, icon = "📄" }) {
  const ref = useRef();
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 11, color: "#8a9e8a", textTransform: "uppercase", letterSpacing: 1 }}>{label}</label>
      <div
        onClick={() => ref.current.click()}
        style={{
          border: "2px dashed #3a5a4a", borderRadius: 8, padding: 12,
          cursor: "pointer", textAlign: "center", background: "#0f1f18",
          transition: "border-color 0.2s", minHeight: 80,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          gap: 6
        }}
      >
        {value
          ? <img src={value} alt={label} style={{ maxHeight: 100, maxWidth: "100%", borderRadius: 4 }} />
          : <><span style={{ fontSize: 28 }}>{icon}</span><span style={{ fontSize: 11, color: "#5a7a6a" }}>Clic para cargar</span></>
        }
      </div>
      <input ref={ref} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
    </div>
  );
}

function Field({ label, children, col = 1 }) {
  return (
    <div style={{ gridColumn: `span ${col}`, display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 11, color: "#8a9e8a", textTransform: "uppercase", letterSpacing: 1 }}>{label}</label>
      {children}
    </div>
  );
}

const inp = {
  width: "100%", padding: "8px 12px", background: "#0f1f18",
  border: "1px solid #2a4a3a", borderRadius: 6, color: "#e8f0e8",
  fontSize: 14, outline: "none", boxSizing: "border-box",
  fontFamily: "inherit"
};

function MemberForm({ initial, onSave, onCancel }) {
  const [m, setM] = useState(initial || { ...defaultMember, id: Date.now() });
  const set = (k, v) => setM(prev => ({ ...prev, [k]: v }));

  const getLocation = () => {
    if (!navigator.geolocation) return alert("Geolocalización no disponible");
    navigator.geolocation.getCurrentPosition(pos => {
      set("latitud", pos.coords.latitude.toFixed(6));
      set("longitud", pos.coords.longitude.toFixed(6));
    });
  };

  const sectionTitle = (t) => (
    <div style={{
      gridColumn: "1/-1", paddingBottom: 6, marginTop: 8,
      borderBottom: "1px solid #2a4a3a", color: "#c8a96e",
      fontSize: 13, fontWeight: "600", letterSpacing: 2, textTransform: "uppercase"
    }}>{t}</div>
  );

  return (
    <div style={{
      background: "#142218", borderRadius: 16, padding: 24,
      border: "1px solid #2a4a3a", maxWidth: 780, margin: "0 auto"
    }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {sectionTitle("👤 Datos Personales")}
        <Field label="Nombre *"><input style={inp} value={m.nombre} onChange={e => set("nombre", e.target.value)} placeholder="Nombre" /></Field>
        <Field label="Apellido *"><input style={inp} value={m.apellido} onChange={e => set("apellido", e.target.value)} placeholder="Apellido" /></Field>
        <Field label="Apodo / Nickname"><input style={inp} value={m.apodo} onChange={e => set("apodo", e.target.value)} placeholder="Ej: Pepe" /></Field>
        <Field label="Parentesco">
          <select style={inp} value={m.parentesco} onChange={e => set("parentesco", e.target.value)}>
            <option value="">Seleccionar...</option>
            {RELATIONSHIPS.map(r => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Fecha de Nacimiento"><input style={inp} type="date" value={m.fechaNacimiento} onChange={e => set("fechaNacimiento", e.target.value)} /></Field>
        <Field label="Nacionalidad"><input style={inp} value={m.nacionalidad} onChange={e => set("nacionalidad", e.target.value)} placeholder="Ej: Argentina" /></Field>
        <Field label="DNI / Documento" col={2}><input style={inp} value={m.dni} onChange={e => set("dni", e.target.value)} placeholder="Número de documento" /></Field>

        {sectionTitle("📞 Contacto")}
        <Field label="Teléfono"><input style={inp} value={m.telefono} onChange={e => set("telefono", e.target.value)} placeholder="+54 9 11..." /></Field>
        <Field label="Email"><input style={inp} type="email" value={m.email} onChange={e => set("email", e.target.value)} placeholder="correo@..." /></Field>

        {sectionTitle("🏥 Salud")}
        <Field label="Grupo Sanguíneo">
          <select style={inp} value={m.grupoSanguineo} onChange={e => set("grupoSanguineo", e.target.value)}>
            <option value="">Seleccionar...</option>
            {BLOOD_TYPES.map(b => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Obra Social / Seguro"><input style={inp} value={m.obra_social} onChange={e => set("obra_social", e.target.value)} /></Field>
        <Field label="Nro. Afiliado"><input style={inp} value={m.nro_afiliado} onChange={e => set("nro_afiliado", e.target.value)} /></Field>
        <Field label="Alergias"><input style={inp} value={m.alergias} onChange={e => set("alergias", e.target.value)} placeholder="Ej: Penicilina, Polen..." /></Field>
        <Field label="Medicamentos habituales" col={2}><input style={inp} value={m.medicamentos} onChange={e => set("medicamentos", e.target.value)} /></Field>

        {sectionTitle("🏠 Dirección")}
        <Field label="Dirección" col={2}><input style={inp} value={m.direccion} onChange={e => set("direccion", e.target.value)} /></Field>
        <Field label="Ciudad"><input style={inp} value={m.ciudad} onChange={e => set("ciudad", e.target.value)} /></Field>
        <Field label="Provincia"><input style={inp} value={m.provincia} onChange={e => set("provincia", e.target.value)} /></Field>
        <Field label="País"><input style={inp} value={m.pais} onChange={e => set("pais", e.target.value)} /></Field>

        {sectionTitle("📍 Ubicación")}
        <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: "#c8a96e" }}>
            <input type="checkbox" checked={m.compartirUbicacion} onChange={e => set("compartirUbicacion", e.target.checked)} />
            Compartir ubicación con terceros
          </label>
          <button onClick={getLocation} style={{
            padding: "6px 14px", background: "#2a4a3a", border: "1px solid #3a6a4a",
            borderRadius: 6, color: "#c8a96e", cursor: "pointer", fontSize: 13
          }}>📍 Obtener GPS</button>
          {m.latitud && <span style={{ fontSize: 12, color: "#8a9e8a" }}>{m.latitud}, {m.longitud}</span>}
        </div>

        {sectionTitle("📸 Fotos")}
        <div style={{ gridColumn: "1/-1", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          <PhotoUpload label="Foto de Perfil" value={m.foto} onChange={v => set("foto", v)} icon="🤳" />
          <PhotoUpload label="DNI - Frente" value={m.dniFrontal} onChange={v => set("dniFrontal", v)} icon="🪪" />
          <PhotoUpload label="DNI - Dorso" value={m.dniDorsal} onChange={v => set("dniDorsal", v)} icon="🪪" />
        </div>

        {sectionTitle("📝 Notas")}
        <Field label="Notas adicionales" col={2}>
          <textarea style={{ ...inp, minHeight: 70, resize: "vertical" }} value={m.notas} onChange={e => set("notas", e.target.value)} placeholder="Información adicional relevante..." />
        </Field>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "flex-end" }}>
        <button onClick={onCancel} style={{
          padding: "10px 24px", background: "transparent",
          border: "1px solid #3a5a4a", borderRadius: 8, color: "#8a9e8a", cursor: "pointer"
        }}>Cancelar</button>
        <button onClick={() => onSave(m)} style={{
          padding: "10px 28px", background: "linear-gradient(135deg, #c8a96e, #a07840)",
          border: "none", borderRadius: 8, color: "#0d1810", fontWeight: "700",
          cursor: "pointer", fontSize: 15
        }}>💾 Guardar</button>
      </div>
    </div>
  );
}

function MemberCard({ member, onEdit, onDelete, onView }) {
  const age = member.fechaNacimiento
    ? Math.floor((Date.now() - new Date(member.fechaNacimiento)) / 31557600000)
    : null;

  return (
    <div style={{
      background: "linear-gradient(160deg, #142218 0%, #0d1810 100%)",
      border: "1px solid #2a4a3a", borderRadius: 16, padding: 20,
      cursor: "pointer", transition: "all 0.2s", position: "relative",
      display: "flex", flexDirection: "column", gap: 12
    }}
      onClick={() => onView(member)}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "#c8a96e"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a4a3a"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <Avatar foto={member.foto} nombre={`${member.nombre} ${member.apellido}`} size={64} />
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, color: "#e8f0e8", fontWeight: "700" }}>
            {member.nombre} {member.apellido}
            {member.apodo && <span style={{ fontSize: 13, color: "#8a9e8a", fontFamily: "inherit", fontWeight: 400 }}> "{member.apodo}"</span>}
          </div>
          {member.parentesco && <div style={{ fontSize: 12, color: "#c8a96e", textTransform: "uppercase", letterSpacing: 1 }}>{member.parentesco}</div>}
          {age !== null && <div style={{ fontSize: 12, color: "#5a8a6a" }}>{age} años</div>}
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {member.grupoSanguineo && (
          <span style={{ background: "#1f1008", border: "1px solid #5a2a00", borderRadius: 20, padding: "2px 10px", fontSize: 11, color: "#e08050" }}>
            🩸 {member.grupoSanguineo}
          </span>
        )}
        {member.telefono && (
          <span style={{ background: "#0a1a20", border: "1px solid #1a4a5a", borderRadius: 20, padding: "2px 10px", fontSize: 11, color: "#70b0c0" }}>
            📞 {member.telefono}
          </span>
        )}
        {member.compartirUbicacion && member.latitud && (
          <span style={{ background: "#0a1a10", border: "1px solid #1a4a2a", borderRadius: 20, padding: "2px 10px", fontSize: 11, color: "#70c090" }}>
            📍 GPS
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 4 }} onClick={e => e.stopPropagation()}>
        <button onClick={() => onEdit(member)} style={{
          flex: 1, padding: "6px", background: "#1a3a2a", border: "1px solid #2a5a3a",
          borderRadius: 6, color: "#8aba9a", cursor: "pointer", fontSize: 12
        }}>✏️ Editar</button>
        <button onClick={() => onDelete(member.id)} style={{
          padding: "6px 12px", background: "#2a1010", border: "1px solid #4a2020",
          borderRadius: 6, color: "#c07070", cursor: "pointer", fontSize: 12
        }}>🗑️</button>
      </div>
    </div>
  );
}

function MemberDetail({ member, onClose, onEdit }) {
  const age = member.fechaNacimiento
    ? Math.floor((Date.now() - new Date(member.fechaNacimiento)) / 31557600000)
    : null;

  const mapsUrl = member.latitud
    ? `https://www.google.com/maps?q=${member.latitud},${member.longitud}`
    : null;

  const Row = ({ icon, label, value }) => value ? (
    <div style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: "1px solid #1a2e1a" }}>
      <span style={{ width: 20 }}>{icon}</span>
      <span style={{ color: "#5a7a6a", fontSize: 13, minWidth: 120 }}>{label}</span>
      <span style={{ color: "#d0e8d0", fontSize: 13, flex: 1 }}>{value}</span>
    </div>
  ) : null;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 20, overflowY: "auto"
    }}>
      <div style={{
        background: "#0f1f18", border: "1px solid #2a4a3a", borderRadius: 20,
        maxWidth: 700, width: "100%", maxHeight: "90vh", overflowY: "auto",
        padding: 28
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <Avatar foto={member.foto} nombre={`${member.nombre} ${member.apellido}`} size={90} />
            <div>
              <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", color: "#e8f0e8", fontSize: 26 }}>
                {member.nombre} {member.apellido}
              </h2>
              {member.apodo && <p style={{ margin: "4px 0 0", color: "#8a9e8a", fontStyle: "italic" }}>"{member.apodo}"</p>}
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                {member.parentesco && <span style={{ background: "#1a3a1a", border: "1px solid #2a5a2a", borderRadius: 20, padding: "2px 12px", fontSize: 12, color: "#c8a96e" }}>{member.parentesco}</span>}
                {age !== null && <span style={{ background: "#1a2a3a", border: "1px solid #2a3a5a", borderRadius: 20, padding: "2px 12px", fontSize: 12, color: "#7090b0" }}>{age} años</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: "#5a7a6a", fontSize: 24, cursor: "pointer" }}>✕</button>
        </div>

        <Row icon="🪪" label="DNI" value={member.dni} />
        <Row icon="📅" label="Nacimiento" value={member.fechaNacimiento} />
        <Row icon="🌎" label="Nacionalidad" value={member.nacionalidad} />
        <Row icon="📞" label="Teléfono" value={member.telefono} />
        <Row icon="📧" label="Email" value={member.email} />
        <Row icon="🏠" label="Dirección" value={[member.direccion, member.ciudad, member.provincia, member.pais].filter(Boolean).join(", ")} />
        <Row icon="🩸" label="Grupo sanguíneo" value={member.grupoSanguineo} />
        <Row icon="⚠️" label="Alergias" value={member.alergias} />
        <Row icon="💊" label="Medicamentos" value={member.medicamentos} />
        <Row icon="🏥" label="Obra Social" value={member.obra_social} />
        <Row icon="🔖" label="Nro. Afiliado" value={member.nro_afiliado} />
        {member.notas && <Row icon="📝" label="Notas" value={member.notas} />}

        {member.compartirUbicacion && member.latitud && (
          <div style={{ marginTop: 16 }}>
            <a href={mapsUrl} target="_blank" rel="noreferrer" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "#1a3a2a", border: "1px solid #2a6a4a",
              borderRadius: 8, padding: "8px 16px", color: "#70c090",
              textDecoration: "none", fontSize: 13
            }}>📍 Ver en Google Maps ({member.latitud}, {member.longitud})</a>
          </div>
        )}

        {(member.dniFrontal || member.dniDorsal) && (
          <div style={{ marginTop: 20 }}>
            <div style={{ color: "#c8a96e", fontSize: 13, fontWeight: 600, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Documento (DNI)</div>
            <div style={{ display: "flex", gap: 12 }}>
              {member.dniFrontal && (
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: "#5a7a6a", marginBottom: 4 }}>FRENTE</div>
                  <img src={member.dniFrontal} alt="DNI Frente" style={{ width: "100%", borderRadius: 8, border: "1px solid #2a4a3a" }} />
                </div>
              )}
              {member.dniDorsal && (
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: "#5a7a6a", marginBottom: 4 }}>DORSO</div>
                  <img src={member.dniDorsal} alt="DNI Dorso" style={{ width: "100%", borderRadius: 8, border: "1px solid #2a4a3a" }} />
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          <button onClick={() => { onEdit(member); onClose(); }} style={{
            flex: 1, padding: "10px", background: "#1a3a2a", border: "1px solid #2a5a3a",
            borderRadius: 8, color: "#8aba9a", cursor: "pointer"
          }}>✏️ Editar ficha</button>
          <button onClick={onClose} style={{
            padding: "10px 20px", background: "transparent", border: "1px solid #2a4a3a",
            borderRadius: 8, color: "#5a7a6a", cursor: "pointer"
          }}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

export default function FamiliaApp() {
  const [members, setMembers] = useState([]);
  const [view, setView] = useState("home"); // home | form | detail
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const r = await window.storage.get(STORAGE_KEY);
        if (r?.value) setMembers(JSON.parse(r.value));
      } catch {}
    };
    load();
  }, []);

  const save = async (updated) => {
    setMembers(updated);
    try { await window.storage.set(STORAGE_KEY, JSON.stringify(updated)); } catch {}
  };

  const handleSave = (m) => {
    const updated = editing?.id
      ? members.map(x => x.id === m.id ? m : x)
      : [...members, m];
    save(updated);
    setEditing(null);
    setView("home");
  };

  const handleDelete = (id) => {
    if (!confirm("¿Eliminar este miembro?")) return;
    save(members.filter(m => m.id !== id));
  };

  const filtered = members.filter(m =>
    `${m.nombre} ${m.apellido} ${m.apodo} ${m.parentesco}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{
      minHeight: "100vh", background: "#0a1510",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#d0e8d0"
    }}>
      {/* Load Google Font */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@300;400;600&display=swap');`}</style>

      {/* Header */}
      <header style={{
        background: "linear-gradient(135deg, #0d1f16 0%, #142218 100%)",
        borderBottom: "1px solid #1a3a2a", padding: "18px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between"
      }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: "#c8a96e", letterSpacing: 1 }}>
            🌿 Árbol Familiar
          </div>
          <div style={{ fontSize: 12, color: "#5a7a6a", letterSpacing: 2 }}>{members.length} MIEMBROS REGISTRADOS</div>
        </div>
        {view === "home" && (
          <button onClick={() => { setEditing(null); setView("form"); }} style={{
            padding: "10px 22px", background: "linear-gradient(135deg, #c8a96e, #a07840)",
            border: "none", borderRadius: 10, color: "#0d1810", fontWeight: "700",
            cursor: "pointer", fontSize: 15
          }}>+ Agregar</button>
        )}
        {view !== "home" && (
          <button onClick={() => setView("home")} style={{
            padding: "8px 18px", background: "transparent", border: "1px solid #2a4a3a",
            borderRadius: 8, color: "#8a9e8a", cursor: "pointer"
          }}>← Volver</button>
        )}
      </header>

      <main style={{ padding: "24px", maxWidth: 1000, margin: "0 auto" }}>
        {view === "home" && (
          <>
            {members.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 20px" }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>👨‍👩‍👧‍👦</div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#8a9e8a", marginBottom: 8 }}>
                  Tu familia te espera
                </div>
                <div style={{ color: "#3a5a4a", fontSize: 14 }}>
                  Comenzá agregando el primer miembro de tu familia
                </div>
              </div>
            ) : (
              <>
                <input
                  value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="🔍 Buscar por nombre, parentesco..."
                  style={{ ...inp, marginBottom: 20, width: "100%", padding: "12px 16px", fontSize: 15 }}
                />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
                  {filtered.map(m => (
                    <MemberCard key={m.id} member={m}
                      onEdit={(m) => { setEditing(m); setView("form"); }}
                      onDelete={handleDelete}
                      onView={(m) => { setViewing(m); }}
                    />
                  ))}
                </div>
                {filtered.length === 0 && (
                  <div style={{ textAlign: "center", padding: 40, color: "#3a5a4a" }}>Sin resultados para "{search}"</div>
                )}
              </>
            )}
          </>
        )}

        {view === "form" && (
          <MemberForm
            initial={editing}
            onSave={handleSave}
            onCancel={() => setView("home")}
          />
        )}
      </main>

      {viewing && (
        <MemberDetail
          member={viewing}
          onClose={() => setViewing(null)}
          onEdit={(m) => { setEditing(m); setViewing(null); setView("form"); }}
        />
      )}
    </div>
  );
}
