;; Media de las tres estadísticas de un héroe: (fuerza + inteligencia + velocidad) / 3.
;; Trabaja con f64 y NO redondea: el redondeo se hace en JavaScript después de sumar las medias del equipo.
(module
  (func $media (export "media")
    (param $fuerza f64) (param $inteligencia f64) (param $velocidad f64)
    (result f64)
    local.get $fuerza
    local.get $inteligencia
    f64.add
    local.get $velocidad
    f64.add
    f64.const 3
    f64.div))