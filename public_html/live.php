<?php
declare(strict_types=1);
ini_set('display_errors','0');
ob_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function respond(array $data): void {
    ob_clean();
    echo json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function fallback(string $code): array {
    return ['status'=>'link','reason'=>$code];
}
final class LiveFailure extends RuntimeException {}
function youtube(string $resource, array $params, string $key): array {
    $ch = curl_init('https://youtube.googleapis.com/youtube/v3/'.$resource.'?'.http_build_query($params));
    curl_setopt_array($ch, [
        CURLOPT_HTTPHEADER => ['X-Goog-Api-Key: '.$key],
        CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 6
    ]);
    $raw = curl_exec($ch);
    if (!$raw) throw new LiveFailure('conexion');
    $http=(int)curl_getinfo($ch,CURLINFO_HTTP_CODE);
    if ($http!==200) {
        $error=json_decode($raw,true)['error'] ?? [];
        $reason=$error['errors'][0]['reason'] ?? '';
        foreach (($error['details']??[]) as $detail) {
            if (!empty($detail['reason'])) { $reason=$detail['reason']; break; }
        }
        // No devolver mensajes de Google, direcciones IP ni datos de la clave.
        $message=strtolower((string)($error['message']??''));
        if (str_contains($message,'requests from this ip') || str_contains($message,'ip address restriction')) {
            $reason='API_KEY_IP_ADDRESS_BLOCKED';
        }
        $code=match($reason){
            'API_KEY_IP_ADDRESS_BLOCKED','ipRefererBlocked'=>'ip_restringida',
            'API_KEY_HTTP_REFERRER_BLOCKED','API_KEY_SERVICE_BLOCKED'=>'restriccion_clave',
            'API_KEY_INVALID','keyInvalid'=>'clave_invalida',
            'SERVICE_DISABLED','accessNotConfigured'=>'api_deshabilitada',
            'quotaExceeded','dailyLimitExceeded','rateLimitExceeded'=>'cuota',
            'playlistNotFound'=>'lista_no_disponible',
            'forbidden','PERMISSION_DENIED'=>'acceso_denegado',
            'API_KEY_NOT_FOUND','API_KEY_EXPIRED','API_KEY_INVALID_FORMAT'=>'clave_invalida',
            'API_KEY_UNRESTRICTED','API_KEY_HTTP_REFERRER_RESTRICTED'=>'restriccion_clave',
            'invalidCriteria','invalidParameter','badRequest'=>'parametro_invalido',
            'channelNotFound'=>'canal_no_encontrado',
            'API_KEY_MISSING','UNAUTHENTICATED'=>'autenticacion',
            'CONSUMER_INVALID','PROJECT_DELETED'=>'proyecto_invalido',
            default=>'youtube_'.$resource.'_http_'.$http
        };
        throw new LiveFailure($code,$http);
    }
    $payload=json_decode($raw,true,512,JSON_THROW_ON_ERROR);
    if (!isset($payload['items']) || !is_array($payload['items'])) throw new LiveFailure('respuesta_invalida');
    return $payload['items'];
}
try {
    $dir = dirname(__DIR__).'/private/';
    if (!is_file($dir.'connections.php')) respond(fallback('conexion_privada_ausente'));
    require_once $dir.'connections.php';
    try { $key=skyYoutubeKey(); }
    catch (SkyConfigError $e) { respond(fallback($e->getMessage())); }
    if (!function_exists('curl_init')) respond(fallback('curl_ausente'));
    $file = fopen($dir.'skyluxe-youtube-cache.json','c+');
    if (!$file || !flock($file,LOCK_EX)) respond(fallback('cache_sin_acceso'));

    $version=hash_hmac('sha256','SkyLuxeLive-v4',$key);
    $cache = json_decode(stream_get_contents($file),true) ?: [];
    if (($cache['version'] ?? '')===$version && ($cache['until'] ?? 0)>time() && isset($cache['result']['status'])) respond($cache['result']);
    $result = fallback('respuesta_invalida');
    try {
        $channels = youtube('channels',['part'=>'contentDetails','forHandle'=>'@SkyLuxeFlightSimulator'],$key);
        $uploads = $channels[0]['contentDetails']['relatedPlaylists']['uploads'] ?? '';
        if (!$uploads) throw new LiveFailure('canal_no_encontrado');
        $items = youtube('playlistItems',['part'=>'contentDetails','playlistId'=>$uploads,'maxResults'=>50],$key);
        $ids = array_column(array_column($items,'contentDetails'),'videoId');
        $videos = $ids ? youtube('videos',['part'=>'snippet,liveStreamingDetails,status','id'=>implode(',',$ids)],$key) : [];
        $out = ['status'=>'ok','live'=>null,'next'=>[],'past'=>[]];
        foreach ($videos as $v) {
            $s=$v['snippet']; $d=$v['liveStreamingDetails'] ?? [];
            if (!$d || $v['status']['privacyStatus']!=='public' || $s['channelId']!==$channels[0]['id']) continue;
            $item=['id'=>$v['id'],'title'=>$s['title'],'embed'=>!empty($v['status']['embeddable']),
                   'chat'=>isset($d['activeLiveChatId']),'date'=>$d['scheduledStartTime'] ?? ''];
            if (isset($d['actualEndTime'])) $out['past'][]=$item;
            elseif ($s['liveBroadcastContent']==='live') $out['live']=$item;
            elseif ($s['liveBroadcastContent']==='upcoming') $out['next'][]=$item;
        }
        usort($out['next'],fn($a,$b)=>strcmp($a['date'],$b['date']));
        $out['past']=array_slice($out['past'],0,4);
        $out['next']=array_slice($out['next'],0,3);
        $result=$out;
    } catch (LiveFailure $e) { $result=fallback($e->getMessage()); if ($e->getCode()) $result["http"]=$e->getCode(); }
    catch (Throwable $e) { $result=fallback('respuesta_invalida'); }
    rewind($file);
    ftruncate($file,0);
    fwrite($file,json_encode(['version'=>$version,'until'=>time()+60,'result'=>$result]));
    fclose($file);
    respond($result);
} catch (Throwable $e) { respond(fallback('error_php')); }
