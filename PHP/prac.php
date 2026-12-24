<?php
$monto_prestamo = rand(10, 100);
$plazo_meses = "12";
for ($prestamo = 1; $prestamo <= 12; $prestamo){
    $monto_total = $monto_prestamo / $plazo_meses;
    echo "los meses son $plazo_meses . los montos son: $monto_total";
}
?>